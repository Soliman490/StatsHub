# python-api/main.py
import os
import hmac
import hashlib
import time
from datetime import datetime

from fastapi import FastAPI, Header, HTTPException, status, Request, Depends
from pydantic import BaseModel
from celery import Celery
from pymongo import MongoClient, ReturnDocument

app = FastAPI()
celery_app = Celery('prostats', broker=os.environ.get('CELERY_BROKER_URL', 'redis://broker-redis:6379/0'))
mongo = MongoClient(os.environ.get('MONGO_URI', 'mongodb://mongo:27017'))
db = mongo.prostats

INTERNAL_SECRET = os.environ['INTERNAL_API_SECRET']
TIMESTAMP_WINDOW_SECONDS = 300  # 5 minutes


class ProcessRequest(BaseModel):
    match_id: str
    trigger_source: str  # 'webhook' | 'manual' | 'cron' | 'stale_sweep'


async def verify_internal(
    request: Request,
    x_internal_signature: str = Header(None),
    x_timestamp: str = Header(None)
):
    if not x_internal_signature or not x_timestamp:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Missing signature or timestamp")

    try:
        request_time = int(x_timestamp) / 1000  # ms -> s, matches Date.now() on Node side
    except ValueError:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Malformed timestamp")

    if abs(time.time() - request_time) > TIMESTAMP_WINDOW_SECONDS:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Timestamp outside allowed window")

    expected = hmac.new(
        INTERNAL_SECRET.encode(),
        f"{request.url.path}:{x_timestamp}".encode(),
        hashlib.sha256
    ).hexdigest()

    if not hmac.compare_digest(x_internal_signature, expected):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Invalid signature")


@app.post("/api/internal/process-match")
async def enqueue_match_processing(
    req: ProcessRequest,
    request: Request,
    x_internal_signature: str = Header(None),
    x_timestamp: str = Header(None)
):
    await verify_internal(request, x_internal_signature, x_timestamp)

    # FIX #1: Accept 'stale' as well as 'pending'
    result = db.matches.find_one_and_update(
        {
            '_id': req.match_id,
            'processingStatus': {'$in': ['pending', 'stale']}
        },
        {
            '$set': {
                'processingStatus': 'queued',
                'queuedAt': datetime.utcnow(),
                'queuedBy': req.trigger_source,
                'lastHeartbeat': datetime.utcnow()
            }
        },
        return_document=ReturnDocument.AFTER
    )

    if not result:
        return {
            "status": "already_queued_or_processing",
            "match_id": req.match_id
        }

    task = celery_app.send_task(
        'process_match_batch',
        args=[req.match_id]
    )

    return {
        "status": "queued",
        "match_id": req.match_id,
        "task_id": task.id
    }


@app.get("/health")
async def health():
    return {"status": "ok"}