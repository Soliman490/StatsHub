# python-worker/tasks.py
import json
import os
import threading
import time
from datetime import datetime, timedelta

from celery import Celery, Task
import pymongo
import redis
from bson import ObjectId
from analytics import calculate_advanced_stats

# ─── Configuration ───
celery_app = Celery('prostats', broker=os.environ.get('CELERY_BROKER_URL', 'redis://broker-redis:6379/0'))
mongo = pymongo.MongoClient(os.environ.get('MONGO_URI', 'mongodb://mongo:27017'))
db = mongo.prostats
cache = redis.Redis(
    host=os.environ.get('CACHE_REDIS_HOST', 'cache-redis'),
    port=int(os.environ.get('CACHE_REDIS_PORT', '6379')),
    db=0,
    decode_responses=True
)


# ─── Custom Exceptions ───
class AlreadyProcessingError(Exception):
    """Raised when a redelivered/duplicate task loses the atomic guard."""
    pass


class TransientProcessingError(Exception):
    """Raised for retryable errors (DB timeouts, transient computation failures)."""
    pass


# ─── Task Base Class ───
class MatchProcessingTask(Task):
    def on_failure(self, exc, task_id, args, kwargs, einfo):
        match_id = args[0] if args else kwargs.get('match_id')

        if isinstance(exc, AlreadyProcessingError):
            print(f"[{task_id}] Duplicate delivery for match {match_id} — "
                  f"another worker already owns it. Ignoring.")
            return

        match = db.matches.find_one({'_id': ObjectId(match_id)})
        db.deadLetters.insert_one({
            'matchId': match_id,
            'taskId': task_id,
            'error': str(exc),
            'attemptCount': match.get('attemptCount', 0) if match else None,
            'timestamp': datetime.utcnow()
        })
        db.matches.update_one(
            {'_id': ObjectId(match_id)},
            {'$set': {'processingStatus': 'error', 'errorAt': datetime.utcnow()}}
        )
        # TODO: Send Slack/email alert


# ─── Heartbeat Thread ───
def heartbeat_thread(match_id, stop_event):
    while not stop_event.wait(30):
        db.matches.update_one(
            {'_id': ObjectId(match_id)},
            {'$set': {'lastHeartbeat': datetime.utcnow()}}
        )


# ─── Main Task ───
@celery_app.task(
    name='process_match_batch',
    bind=True,
    base=MatchProcessingTask,
    autoretry_for=(TransientProcessingError,),
    retry_backoff=True,
    retry_backoff_max=120,
    retry_jitter=True,
    max_retries=3
)
def process_match_batch(self, match_id: str):
    stop_event = threading.Event()
    heartbeat = None
    match_oid = ObjectId(match_id)

    # 1. Atomic start
    match = db.matches.find_one_and_update(
        {'_id': match_oid, 'processingStatus': {'$in': ['queued', 'stale']}},
        {
            '$set': {
                'processingStatus': 'processing',
                'processingStartedAt': datetime.utcnow(),
                'lastHeartbeat': datetime.utcnow()
            },
            '$inc': {'attemptCount': 1}
        },
        return_document=pymongo.ReturnDocument.AFTER
    )

    if not match:
        raise AlreadyProcessingError(
            f"Match {match_id} not in 'queued'/'stale' state"
        )

    captured_data_version = match['dataVersion']

    try:
        heartbeat = threading.Thread(target=heartbeat_thread, args=(match_id, stop_event))
        heartbeat.daemon = True
        heartbeat.start()

               # 2. Run analytics with real calculations
        try:
            stats = calculate_advanced_stats(match_id, db)
        except (pymongo.errors.PyMongoError, TimeoutError, ConnectionError) as exc:
            raise TransientProcessingError(str(exc)) from exc
        # 3. FIX #6: Re-check dataVersion before writing cache
        current = db.matches.find_one({'_id': match_oid}, {'dataVersion': 1})
        if current['dataVersion'] != captured_data_version:
            print(f"[{match_id}] dataVersion changed mid-task "
                  f"({captured_data_version} -> {current['dataVersion']}) — "
                  f"discarding stale results.")
            return {'status': 'discarded_stale_data_version', 'match_id': match_id}

        # 4. Pipeline write to cache
        pipe = cache.pipeline()
        for player_id, player_stats in stats.get('players', {}).items():
            pipe.setex(
                f"player:stats:{player_id}",
                timedelta(hours=24),
                json.dumps({
                    'status': 'ready',
                    'lastUpdated': datetime.utcnow().isoformat(),
                    'dataVersion': captured_data_version,
                    'matchId': match_id,
                    **player_stats
                })
            )

        pipe.setex(
            f"match:stats:{match_id}",
            timedelta(hours=24),
            json.dumps({
                'status': 'ready',
                'lastUpdated': datetime.utcnow().isoformat(),
                'dataVersion': captured_data_version,
                **stats.get('match', {})
            })
        )

        # Cache momentum and pass networks separately
        if stats.get('momentum'):
            pipe.setex(
                f"match:momentum:{match_id}",
                timedelta(hours=24),
                json.dumps({
                    'status': 'ready',
                    'lastUpdated': datetime.utcnow().isoformat(),
                    'dataVersion': captured_data_version,
                    'momentum': stats['momentum']
                })
            )

        if stats.get('passNetworks'):
            pipe.setex(
                f"match:passnetworks:{match_id}",
                timedelta(hours=24),
                json.dumps({
                    'status': 'ready',
                    'lastUpdated': datetime.utcnow().isoformat(),
                    'dataVersion': captured_data_version,
                    'passNetworks': stats['passNetworks']
                })
            )

        pipe.execute()

        # 5. Mark completed
        db.matches.update_one(
            {'_id': match_oid},
            {
                '$set': {
                    'processingStatus': 'completed',
                    'completedAt': datetime.utcnow(),
                    'processedDataVersion': captured_data_version,
                    'processedStats': stats
                }
            }
        )

        return {'status': 'completed', 'players': len(stats.get('players', {}))}

    except TransientProcessingError:
        raise  # Let autoretry_for handle it

    finally:
        stop_event.set()
        if heartbeat:
            heartbeat.join(timeout=5)


# ─── Celery Worker Entry Point ───
if __name__ == '__main__':
    celery_app.worker_main()