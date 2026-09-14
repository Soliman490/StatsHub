// Computes how much a single event contributes to home/away score.
// Used both when inserting new events (POST /batch) and when diffing an
// event's before/after state on correction (PATCH routes), so "new goal",
// "goal removed", "goal type changed", and "voided" all share one rule.
function getGoalContribution(event, homeTeamId, awayTeamId) {
  if (event.status === 'voided') {
    return { home: 0, away: 0 };
  }

  const teamId = event.teamId?.toString();
  const isHome = teamId === homeTeamId?.toString();
  const isAway = teamId === awayTeamId?.toString();
  const eventType = (event.eventType || '').toLowerCase();

  if (eventType === 'shot' && event.success === true && event.attributes?.outcome === 'Goal') {
    return { home: isHome ? 1 : 0, away: isAway ? 1 : 0 };
  }

  if (eventType === 'penalty' && event.success === true) {
    return { home: isHome ? 1 : 0, away: isAway ? 1 : 0 };
  }

  if (eventType === 'owngoal') {
    // Own goals credit the opposing team.
    return { home: isAway ? 1 : 0, away: isHome ? 1 : 0 };
  }

  return { home: 0, away: 0 };
}

module.exports = { getGoalContribution };