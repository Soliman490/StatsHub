export interface EventTypeConfig {
  type: string;
  label: string;
  color: string;
}

// Curated from the real eventType values produced by EventPayloadMapper.cs.
// Only spatially-meaningful types are included (halfmarker, card, substitution,
// owngoal, etc. carry no useful pitch position and are excluded).
export const EVENT_TYPE_CONFIG: EventTypeConfig[] = [
  { type: 'pass', label: 'Passes', color: '#3b82f6' },
  { type: 'shot', label: 'Shots', color: '#f97316' },
  { type: 'cross', label: 'Crosses', color: '#eab308' },
  { type: 'balllost', label: 'Ball Losses', color: '#ef4444' },
  { type: 'dribble', label: 'Dribbles', color: '#a855f7' },
  { type: 'tackle', label: 'Tackles', color: '#14b8a6' },
  { type: 'interception', label: 'Interceptions', color: '#22c55e' },
  { type: 'foul', label: 'Fouls', color: '#dc2626' },
  { type: 'longpass', label: 'Long Passes', color: '#6366f1' },
  { type: 'aerial', label: 'Aerials', color: '#0ea5e9' },
  { type: 'clearance', label: 'Clearances', color: '#94a3b8' },
  { type: 'recovery', label: 'Recoveries', color: '#84cc16' },
];

export const DEFAULT_SELECTED_EVENT_TYPES = ['pass', 'shot'];