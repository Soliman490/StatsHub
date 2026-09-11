import type { PopulatedEvent, MatchEvent } from '../types/event.types';

export function mapEventsToMatchEvents(events: PopulatedEvent[]): MatchEvent[] {
  const eventsById = new Map(events.map((e) => [e._id, e]));
  const destinationIds = new Set(
    events.filter((e) => e.relatedEventId).map((e) => e.relatedEventId as string)
  );

  return events
    .filter((event) => !destinationIds.has(event._id))
    .map((event) => {
      const destination = event.relatedEventId ? eventsById.get(event.relatedEventId) : undefined;

      return {
        id: event._id,
         type: event.eventType.toLowerCase(),
        playerName: event.playerId?.name ?? 'Unknown',
        teamId: event.teamId?._id ?? '',
        minute: event.minute,
        startX: event.location.x,
        startY: event.location.y,
        endX: destination?.location.x,
        endY: destination?.location.y,
        outcome: event.success ? 'successful' : 'unsuccessful',
      };
    });
}