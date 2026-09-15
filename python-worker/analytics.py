"""
ProStats Advanced Analytics Module

Calculates sports analytics from match event data:
- xG (Expected Goals)
- xA (Expected Assists)  
- Heatmaps (player position density)
- Pass Networks (team passing patterns)
- Player Ratings (composite performance scores)
- Match Momentum (territorial dominance timeline)
"""

import math
from collections import defaultdict, Counter
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional, Tuple
import pymongo
from bson import ObjectId

# ─── xG Model Constants ───
# Pitch dimensions (normalized 0-100 scale)
PITCH_LENGTH = 100.0
PITCH_WIDTH = 100.0
GOAL_CENTER_X = 100.0
GOAL_CENTER_Y = 50.0
GOAL_WIDTH = 14.0  # Approximate goal width in normalized units

# xG coefficients (simplified model based on location + modifiers)
BASE_XG_COEFFICIENTS = {
    'distance_factor': -0.095,
    'angle_factor': 0.12,
    'header_penalty': -0.35,
    'foot_penalty': 0.0,
    'big_chance_bonus': 0.25,
    'defensive_pressure_penalty': -0.15,
    'one_on_one_bonus': 0.30,
    'long_range_penalty': -0.20,
}

# Event type mappings
SHOT_TYPES = {'shot', 'Shot', 'SHOT', 'goal', 'Goal', 'GOAL'}
PASS_TYPES = {'pass', 'Pass', 'PASS', 'key_pass', 'KeyPass', 'through_ball', 'ThroughBall'}
GOAL_TYPES = {'goal', 'Goal', 'GOAL'}
ASSIST_TYPES = {'assist', 'Assist', 'ASSIST'}
CARD_TYPES = {'yellow_card', 'red_card', 'YellowCard', 'RedCard', 'second_yellow'}
SUBSTITUTION_TYPES = {'substitution', 'Substitution', 'SUBSTITUTION'}
DUEL_TYPES = {'duel', 'Duel', 'DUEL', 'tackle', 'Tackle', 'TACKLE', 'interception', 'Interception'}


def _euclidean_distance(x1: float, y1: float, x2: float, y2: float) -> float:
    """Calculate Euclidean distance between two points."""
    return math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2)


def _calculate_shot_angle(x: float, y: float) -> float:
    """
    Calculate the angle to the goal from a shot position.
    Returns angle in radians (0 to π).
    """
    if x < 0 or x > 100 or y < 0 or y > 100:
        return 0.0

    # Distance to each goal post
    left_post_y = GOAL_CENTER_Y - GOAL_WIDTH / 2
    right_post_y = GOAL_CENTER_Y + GOAL_WIDTH / 2

    dist_to_left = _euclidean_distance(x, y, GOAL_CENTER_X, left_post_y)
    dist_to_right = _euclidean_distance(x, y, GOAL_CENTER_X, right_post_y)
    dist_between_posts = GOAL_WIDTH

    # Law of cosines to find angle
    if dist_to_left == 0 or dist_to_right == 0:
        return math.pi  # Directly in front of goal

    cos_angle = (dist_to_left**2 + dist_to_right**2 - dist_between_posts**2) / (2 * dist_to_left * dist_to_right)
    cos_angle = max(-1.0, min(1.0, cos_angle))  # Clamp to valid range

    return math.acos(cos_angle)


def _calculate_xg(shot_event: Dict[str, Any]) -> float:
    """
    Calculate Expected Goals (xG) for a single shot.

    Factors:
    - Distance from goal
    - Angle to goal
    - Body part (foot vs header)
    - Defensive pressure
    - Big chance flag
    - One-on-one situation
    """
    loc = shot_event.get('normalizedLocation', shot_event.get('location', {}))
    x = loc.get('x', 50)
    y = loc.get('y', 50)

    # Distance to goal center
    distance = _euclidean_distance(x, y, GOAL_CENTER_X, GOAL_CENTER_Y)

    # Normalize distance (closer = higher xG)
    # Max reasonable distance is ~120 (corner to far post)
    normalized_distance = min(distance / 120.0, 1.0)

    # Angle calculation
    angle = _calculate_shot_angle(x, y)
    normalized_angle = angle / math.pi  # 0 to 1

    # Base xG from distance and angle
    base_xg = math.exp(
        BASE_XG_COEFFICIENTS['distance_factor'] * distance +
        BASE_XG_COEFFICIENTS['angle_factor'] * normalized_angle * 10
    )

    # Clamp base xG
    base_xg = max(0.01, min(0.95, base_xg))

    # Apply modifiers from attributes
    attrs = shot_event.get('attributes', {})
    modifiers = 0.0

    # Body part
    body_part = attrs.get('bodyPart', attrs.get('body_part', 'foot')).lower()
    if 'head' in body_part or 'header' in body_part:
        modifiers += BASE_XG_COEFFICIENTS['header_penalty']

    # Big chance
    if attrs.get('bigChance', attrs.get('big_chance', False)):
        modifiers += BASE_XG_COEFFICIENTS['big_chance_bonus']

    # One on one
    if attrs.get('oneOnOne', attrs.get('one_on_one', False)):
        modifiers += BASE_XG_COEFFICIENTS['one_on_one_bonus']

    # Defensive pressure (0-10 scale, higher = more pressure)
    pressure = attrs.get('defensivePressure', attrs.get('pressure', 5))
    if isinstance(pressure, (int, float)):
        pressure_factor = (pressure / 10.0) * BASE_XG_COEFFICIENTS['defensive_pressure_penalty']
        modifiers += pressure_factor

    # Long range shot penalty (>30 meters normalized)
    if distance > 35:
        modifiers += BASE_XG_COEFFICIENTS['long_range_penalty']

    # Calculate final xG
    final_xg = base_xg + modifiers

    # Clamp between 0.01 and 0.99
    return max(0.01, min(0.99, final_xg))


def _calculate_xa(pass_event: Dict[str, Any], recipient_events: List[Dict[str, Any]]) -> float:
    """
    Calculate Expected Assists (xA) for a pass.

    Factors:
    - Pass distance
    - Pass type (through ball, cross, etc.)
    - Defensive line broken
    - Pass success
    - Recipient shot quality
    """
    if not pass_event.get('success', True):
        return 0.0

    loc = pass_event.get('normalizedLocation', pass_event.get('location', {}))
    x = loc.get('x', 50)
    y = loc.get('y', 50)

    attrs = pass_event.get('attributes', {})

    # Base xA from pass location (closer to goal = higher xA potential)
    distance_to_goal = _euclidean_distance(x, y, GOAL_CENTER_X, GOAL_CENTER_Y)
    base_xa = math.exp(-0.08 * distance_to_goal)
    base_xa = max(0.01, min(0.5, base_xa))

    # Pass type modifiers
    pass_type = attrs.get('passType', attrs.get('pass_type', 'standard')).lower()
    modifiers = 0.0

    if 'through' in pass_type or 'through_ball' in pass_type:
        modifiers += 0.20
    elif 'cross' in pass_type:
        modifiers += 0.15
    elif 'long' in pass_type:
        modifiers += 0.05
    elif 'key' in pass_type:
        modifiers += 0.10

    # Defensive line broken
    if attrs.get('defensiveLineBroken', attrs.get('line_broken', False)):
        modifiers += 0.15

    # Progressive pass (moved ball significantly forward)
    end_loc = attrs.get('endLocation', attrs.get('end_location', {}))
    if end_loc:
        end_x = end_loc.get('x', x)
        progress = end_x - x
        if progress > 10:  # Significant forward progress
            modifiers += 0.10 * min(progress / 30.0, 1.0)

    # Check if recipient took a shot within 5 seconds (chain analysis)
    for event in recipient_events:
        if event.get('eventType', '').lower() in SHOT_TYPES:
            shot_time = event.get('minute', 0) * 60 + event.get('second', 0)
            pass_time = pass_event.get('minute', 0) * 60 + pass_event.get('second', 0)
            if 0 < shot_time - pass_time <= 5:  # Within 5 seconds
                shot_xg = _calculate_xg(event)
                modifiers += shot_xg * 0.5  # Partial credit for creating the chance
                break

    final_xa = base_xa + modifiers
    return max(0.01, min(0.8, final_xa))


def _generate_heatmap(events: List[Dict[str, Any]], grid_size: int = 10) -> Dict[str, Any]:
    """
    Generate a heatmap grid from player events.
    Returns a grid of touch density.
    """
    grid = [[0 for _ in range(grid_size)] for _ in range(grid_size)]
    cell_size = 100.0 / grid_size

    for event in events:
        loc = event.get('normalizedLocation', event.get('location', {}))
        x = loc.get('x', -1)
        y = loc.get('y', -1)

        if x < 0 or y < 0:
            continue

        grid_x = min(int(x / cell_size), grid_size - 1)
        grid_y = min(int(y / cell_size), grid_size - 1)

        # Weight different event types
        event_type = event.get('eventType', '').lower()
        weight = 1.0

        if event_type in SHOT_TYPES:
            weight = 2.0
        elif event_type in PASS_TYPES:
            weight = 1.0
        elif event_type in DUEL_TYPES:
            weight = 1.5
        elif 'dribble' in event_type:
            weight = 1.5

        if event.get('success', True):
            weight *= 1.2

        grid[grid_y][grid_x] += weight

    # Normalize to 0-100 scale
    max_val = max(max(row) for row in grid) if any(grid) else 1
    if max_val > 0:
        grid = [[round((cell / max_val) * 100, 1) for cell in row] for row in grid]

    return {
        'grid': grid,
        'gridSize': grid_size,
        'maxIntensity': round(max_val, 1),
        'totalTouches': sum(sum(row) for row in grid)
    }


def _calculate_pass_network(events: List[Dict[str, Any]], team_id: str) -> Dict[str, Any]:
    """
    Build a pass network for a team.
    Returns nodes (players) and edges (pass connections).
    """
    passes = [e for e in events 
              if e.get('eventType', '').lower() in PASS_TYPES 
              and str(e.get('teamId', '')) == str(team_id)]

    nodes = Counter()
    edges = defaultdict(lambda: {'count': 0, 'success': 0, 'xA': 0.0})

    # Group events by chain for recipient tracking
    chain_events = defaultdict(list)
    for e in events:
        chain_id = e.get('chainId')
        if chain_id is not None:
            chain_events[chain_id].append(e)

    for i, pass_event in enumerate(passes):
        passer_id = str(pass_event.get('playerId', ''))
        if not passer_id:
            continue

        nodes[passer_id] += 1

        # Try to find recipient
        recipient_id = None
        attrs = pass_event.get('attributes', {})

        # Direct recipient from attributes
        if 'recipientId' in attrs:
            recipient_id = str(attrs['recipientId'])
        elif 'recipient_id' in attrs:
            recipient_id = str(attrs['recipient_id'])
        else:
            # Try chain-based recipient finding
            chain_id = pass_event.get('chainId')
            if chain_id is not None:
                chain = sorted(chain_events.get(chain_id, []), 
                              key=lambda e: (e.get('minute', 0), e.get('second', 0)))
                pass_idx = next((j for j, e in enumerate(chain) 
                               if e.get('_id') == pass_event.get('_id')), -1)
                if pass_idx >= 0 and pass_idx + 1 < len(chain):
                    next_event = chain[pass_idx + 1]
                    if str(next_event.get('teamId', '')) == str(team_id):
                        recipient_id = str(next_event.get('playerId', ''))

        if recipient_id and recipient_id != passer_id:
            edge_key = tuple(sorted([passer_id, recipient_id]))
            edges[edge_key]['count'] += 1

            if pass_event.get('success', True):
                edges[edge_key]['success'] += 1

            # Calculate xA for this pass
            recipient_events = []
            if chain_id is not None:
                chain = chain_events.get(chain_id, [])
                pass_time = pass_event.get('minute', 0) * 60 + pass_event.get('second', 0)
                recipient_events = [e for e in chain 
                                   if e.get('minute', 0) * 60 + e.get('second', 0) > pass_time]

            xa = _calculate_xa(pass_event, recipient_events)
            edges[edge_key]['xA'] += xa

    # Build network structure
    player_ids = list(nodes.keys())
    network = {
        'nodes': [
            {
                'playerId': pid,
                'passes': count,
                'centrality': round(count / max(nodes.values()), 3) if nodes else 0
            }
            for pid, count in nodes.items()
        ],
        'edges': [
            {
                'source': edge[0],
                'target': edge[1],
                'passes': data['count'],
                'successRate': round(data['success'] / data['count'], 3) if data['count'] > 0 else 0,
                'xA': round(data['xA'], 3)
            }
            for edge, data in edges.items()
        ],
        'totalPasses': sum(nodes.values()),
        'uniqueConnections': len(edges)
    }

    return network


def _calculate_player_rating(player_stats: Dict[str, Any], position: str) -> float:
    """
    Calculate a composite player rating (0-10 scale).

    Weights vary by position:
    - GK: Shot stopping, distribution, positioning
    - DEF: Duels, interceptions, passing accuracy
    - MID: Passes, duels, progressive actions
    - FWD: Goals, xG, shots, key passes
    """
    position_lower = position.lower() if position else 'midfielder'

    # Base rating from actions
    base_rating = 6.0

    # Goal contribution
    goals = player_stats.get('goals', 0)
    xg = player_stats.get('xG', 0)
    assists = player_stats.get('assists', 0)
    xa = player_stats.get('xA', 0)

    goal_bonus = min(goals * 1.0 + (xg * 0.5), 3.0)
    assist_bonus = min(assists * 0.8 + (xa * 0.4), 2.0)

    # Passing
    passes = player_stats.get('passes', 0)
    pass_accuracy = player_stats.get('passAccuracy', 0)
    key_passes = player_stats.get('keyPasses', 0)

    pass_bonus = 0
    if passes > 0:
        pass_bonus += (pass_accuracy - 0.7) * 2  # Above 70% is good
        pass_bonus += min(key_passes * 0.2, 1.0)

    # Duels
    duels_won = player_stats.get('duelsWon', 0)
    duels_total = player_stats.get('duelsTotal', 0)
    duel_bonus = 0
    if duels_total > 0:
        duel_ratio = duels_won / duels_total
        duel_bonus += (duel_ratio - 0.5) * 2

    # Defensive actions
    tackles = player_stats.get('tackles', 0)
    interceptions = player_stats.get('interceptions', 0)
    defensive_bonus = min((tackles + interceptions) * 0.1, 1.5)

    # Discipline
    yellow_cards = player_stats.get('yellowCards', 0)
    red_cards = player_stats.get('redCards', 0)
    discipline_penalty = yellow_cards * 0.3 + red_cards * 1.5

    # Position-specific weighting
    if 'goalkeeper' in position_lower or 'gk' in position_lower:
        rating = base_rating + (player_stats.get('saves', 0) * 0.3) + (pass_accuracy * 0.5) - discipline_penalty
    elif 'defender' in position_lower or 'back' in position_lower:
        rating = base_rating + duel_bonus + defensive_bonus + (pass_bonus * 0.5) - discipline_penalty
    elif 'midfielder' in position_lower or 'mid' in position_lower:
        rating = base_rating + (pass_bonus * 0.8) + (duel_bonus * 0.6) + (assist_bonus * 0.5) - discipline_penalty
    elif 'forward' in position_lower or 'striker' in position_lower or 'wing' in position_lower:
        rating = base_rating + goal_bonus + assist_bonus + (pass_bonus * 0.3) - discipline_penalty
    else:
        rating = base_rating + (goal_bonus * 0.5) + (pass_bonus * 0.5) + (duel_bonus * 0.5) - discipline_penalty

    # Clamp to 0-10
    return round(max(0.0, min(10.0, rating)), 2)


def _calculate_momentum(events: List[Dict[str, Any]], home_team_id: str, away_team_id: str, 
                       interval_minutes: int = 5) -> List[Dict[str, Any]]:
    """
    Calculate match momentum timeline.
    Returns possession and territorial dominance per time interval.
    """
    if not events:
        return []

    max_minute = max(e.get('minute', 0) for e in events)
    intervals = []

    for start in range(0, max_minute + interval_minutes, interval_minutes):
        end = start + interval_minutes
        interval_events = [e for e in events if start <= e.get('minute', 0) < end]

        if not interval_events:
            continue

        home_events = [e for e in interval_events if str(e.get('teamId', '')) == str(home_team_id)]
        away_events = [e for e in interval_events if str(e.get('teamId', '')) == str(away_team_id)]

        total = len(interval_events)
        home_possession = len(home_events) / total if total > 0 else 0.5

        # Territorial dominance (average x position of events)
        home_x = [e.get('normalizedLocation', {}).get('x', 50) for e in home_events 
                  if e.get('normalizedLocation', {}).get('x', -1) >= 0]
        away_x = [e.get('normalizedLocation', {}).get('x', 50) for e in away_events 
                  if e.get('normalizedLocation', {}).get('x', -1) >= 0]

        home_territory = sum(home_x) / len(home_x) if home_x else 50
        away_territory = sum(away_x) / len(away_x) if away_x else 50

        # Shots in interval
        home_shots = len([e for e in home_events if e.get('eventType', '').lower() in SHOT_TYPES])
        away_shots = len([e for e in away_events if e.get('eventType', '').lower() in SHOT_TYPES])

        intervals.append({
            'startMinute': start,
            'endMinute': end,
            'homePossession': round(home_possession, 3),
            'awayPossession': round(1 - home_possession, 3),
            'homeTerritory': round(home_territory, 1),
            'awayTerritory': round(away_territory, 1),
            'homeShots': home_shots,
            'awayShots': away_shots,
            'dominance': round((home_possession * 0.4 + (home_territory / 100) * 0.6) - 0.5, 3)
        })

    return intervals


def calculate_advanced_stats(match_id: str, db: pymongo.database.Database = None) -> Dict[str, Any]:
    """
    Main entry point for calculating advanced match statistics.

    Returns:
    {
        'players': {player_id: {stats...}},
        'match': {team_stats...},
        'momentum': [...],
        'passNetworks': {'home': {...}, 'away': {...}}
    }
    """
    if db is None:
        # This should not happen in production, but allows standalone testing
        raise ValueError("Database connection required")

    # Fetch match and events
    match_oid = ObjectId(match_id)
    match = db.matches.find_one({'_id': match_oid})
    if not match:
        raise ValueError(f"Match {match_id} not found")

    # Half must sort before minute/second — otherwise H1 48:30 (stoppage time)
    # would incorrectly sort after H2 45:00.
    events = list(db.events.find({'matchId': match_oid, 'status': {'$ne': 'voided'}}).sort([('half', 1), ('minute', 1), ('second', 1)]))
        
    if not events:
        return {
            'players': {},
            'match': {
                'homeScore': match.get('score', {}).get('home', 0),
                'awayScore': match.get('score', {}).get('away', 0),
                'totalEvents': 0
            },
            'momentum': [],
            'passNetworks': {'home': {}, 'away': {}}
        }

    home_team_id = str(match.get('homeTeamId', ''))
    away_team_id = str(match.get('awayTeamId', ''))

    # ─── Player-level statistics ───
    player_stats = defaultdict(lambda: {
        'teamId': '',
        'goals': 0,
        'assists': 0,
        'shots': 0,
        'shotsOnTarget': 0,
        'shotsOffTarget': 0,
        'blockedShots': 0,
        'woodwork': 0,
        'xG': 0.0,
        'xA': 0.0,
        'passes': 0,
        'passesCompleted': 0,
        'passAccuracy': 0.0,
        'keyPasses': 0,
        'duelsWon': 0,
        'duelsTotal': 0,
        'tackles': 0,
        'interceptions': 0,
        'yellowCards': 0,
        'redCards': 0,
        'saves': 0,
        'minutesPlayed': 0,
        'events': []
    })

    # Group events by chain for xA calculation
    chain_events = defaultdict(list)
    for e in events:
        chain_id = e.get('chainId')
        if chain_id is not None:
            chain_events[chain_id].append(e)

    # Process each event
    for event in events:
        player_id = str(event.get('playerId', ''))
        if not player_id:
            continue

        team_id = str(event.get('teamId', ''))
        event_type = event.get('eventType', '').lower()

        stats = player_stats[player_id]
        stats['teamId'] = team_id
        stats['events'].append({
            'type': event_type,
            'minute': event.get('minute', 0),
            'success': event.get('success', True)
        })

        # Shots (outcome-driven classification — `success` only means
        # "was this a goal", not "on target"; see attributes.outcome instead)
        if event_type in SHOT_TYPES or event_type in GOAL_TYPES:
            stats['shots'] += 1

            outcome = event.get('attributes', {}).get('outcome')

            if outcome == 'Goal':
                stats['goals'] += 1
                stats['shotsOnTarget'] += 1
            elif outcome == 'Shot Saved':
                stats['shotsOnTarget'] += 1
            elif outcome == 'Shot Missed':
                stats['shotsOffTarget'] += 1
            elif outcome == 'Shot Blocked':
                stats['blockedShots'] += 1
            elif outcome == 'Shot Woodwork':
                stats['woodwork'] += 1

            xg = _calculate_xg(event)
            stats['xG'] += xg

        # Assists
        elif event_type in ASSIST_TYPES:
            stats['assists'] += 1

        # Passes
        elif event_type in PASS_TYPES:
            stats['passes'] += 1
            if event.get('success', True):
                stats['passesCompleted'] += 1

                       # Key pass detection
            attrs = event.get('attributes', {})
            if attrs.get('keyPass', attrs.get('key_pass', False)):
                stats['keyPasses'] += 1

            # Assist detection — assists are stored as eventType 'Pass' with
            # attributes.assist = true (see EventPayloadMapper.cs), not as a
            # separate 'Assist' eventType, so this can't be detected via the
            # ASSIST_TYPES branch above.
            if attrs.get('assist', False):
                stats['assists'] += 1

            # xA calculation
            chain_id = event.get('chainId')
            recipient_events = []
            if chain_id is not None:
                event_time = event.get('minute', 0) * 60 + event.get('second', 0)
                recipient_events = [e for e in chain_events.get(chain_id, [])
                                   if e.get('minute', 0) * 60 + e.get('second', 0) > event_time]

            xa = _calculate_xa(event, recipient_events)
            stats['xA'] += xa

        # Duels
        elif event_type in DUEL_TYPES:
            stats['duelsTotal'] += 1
            if event.get('success', False):
                stats['duelsWon'] += 1
            if 'tackle' in event_type:
                stats['tackles'] += 1
            elif 'interception' in event_type:
                stats['interceptions'] += 1

        # Cards
        elif 'yellow' in event_type:
            stats['yellowCards'] += 1
        elif 'red' in event_type:
            stats['redCards'] += 1

        # Saves (goalkeeper)
        elif 'save' in event_type:
            stats['saves'] += 1

    # Calculate derived stats
    for pid, stats in player_stats.items():
        if stats['passes'] > 0:
            stats['passAccuracy'] = round(stats['passesCompleted'] / stats['passes'], 3)

        # Fetch player info for rating
        player_doc = db.players.find_one({'_id': ObjectId(pid)})
        position = player_doc.get('primaryPosition', 'Midfielder') if player_doc else 'Midfielder'

        stats['rating'] = _calculate_player_rating(stats, position)
        stats['xG'] = round(stats['xG'], 3)
        stats['xA'] = round(stats['xA'], 3)

        # Generate heatmap
        player_events = [e for e in events if str(e.get('playerId', '')) == pid]
        stats['heatmap'] = _generate_heatmap(player_events)

        # Clean up events list (keep count only for response size)
        stats['eventCount'] = len(stats['events'])
        del stats['events']

    # ─── Match-level statistics ───
    home_players = [s for s in player_stats.values() if s['teamId'] == home_team_id]
    away_players = [s for s in player_stats.values() if s['teamId'] == away_team_id]

    match_stats = {
        'homeScore': match.get('score', {}).get('home', 0),
        'awayScore': match.get('score', {}).get('away', 0),
        'totalEvents': len(events),
        'home': {
            'xG': round(sum(p['xG'] for p in home_players), 3),
            'xA': round(sum(p['xA'] for p in home_players), 3),
            'shots': sum(p['shots'] for p in home_players),
            'shotsOnTarget': sum(p['shotsOnTarget'] for p in home_players),
            'shotsOffTarget': sum(p['shotsOffTarget'] for p in home_players),
            'blockedShots': sum(p['blockedShots'] for p in home_players),
            'woodwork': sum(p['woodwork'] for p in home_players),
            'passes': sum(p['passes'] for p in home_players),
            'passAccuracy': round(sum(p['passesCompleted'] for p in home_players) / max(sum(p['passes'] for p in home_players), 1), 3),
            'duelsWon': sum(p['duelsWon'] for p in home_players),
            'tackles': sum(p['tackles'] for p in home_players),
            'interceptions': sum(p['interceptions'] for p in home_players),
            'yellowCards': sum(p['yellowCards'] for p in home_players),
            'redCards': sum(p['redCards'] for p in home_players),
        },
        'away': {
            'xG': round(sum(p['xG'] for p in away_players), 3),
            'xA': round(sum(p['xA'] for p in away_players), 3),
            'shots': sum(p['shots'] for p in away_players),
            'shotsOnTarget': sum(p['shotsOnTarget'] for p in away_players),
            'shotsOffTarget': sum(p['shotsOffTarget'] for p in away_players),
            'blockedShots': sum(p['blockedShots'] for p in away_players),
            'woodwork': sum(p['woodwork'] for p in away_players),
            'passes': sum(p['passes'] for p in away_players),
            'passAccuracy': round(sum(p['passesCompleted'] for p in away_players) / max(sum(p['passes'] for p in away_players), 1), 3),
            'duelsWon': sum(p['duelsWon'] for p in away_players),
            'tackles': sum(p['tackles'] for p in away_players),
            'interceptions': sum(p['interceptions'] for p in away_players),
            'yellowCards': sum(p['yellowCards'] for p in away_players),
            'redCards': sum(p['redCards'] for p in away_players),
        }
    }

    # ─── Momentum timeline ───
    momentum = _calculate_momentum(events, home_team_id, away_team_id)

    # ─── Pass networks ───
    pass_networks = {
        'home': _calculate_pass_network(events, home_team_id),
        'away': _calculate_pass_network(events, away_team_id)
    }

    return {
        'players': dict(player_stats),
        'match': match_stats,
        'momentum': momentum,
        'passNetworks': pass_networks,
        'calculatedAt': datetime.utcnow().isoformat()
    }