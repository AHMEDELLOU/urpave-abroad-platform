import os
import json
import asyncio
from aiokafka import AIOKafkaProducer
from .events import CloudEvent

class KafkaProducer:
    def __init__(self):
        self.bootstrap_servers = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
        self.producer = None
        self._enabled = True

    async def start(self):
        try:
            self.producer = AIOKafkaProducer(
                bootstrap_servers=self.bootstrap_servers,
                value_serializer=lambda v: json.dumps(v).encode('utf-8'),
                request_timeout_ms=2000 # Short timeout for local dev
            )
            await self.producer.start()
            print(f"[KAFKA] Producer connected to {self.bootstrap_servers}")
        except Exception as e:
            # print(f"[KAFKA] Kafka unavailable, continuing without events. Error: {e}")
            self._enabled = False

    async def stop(self):
        if self.producer:
            await self.producer.stop()

    async def emit(self, event: CloudEvent):
        if not self._enabled or not self.producer:
            # print(f"[KAFKA] Kafka unavailable, event {event.event_type} skipped.")
            return

        try:
            await self.producer.send_and_wait(event.event_type, event.to_dict())
            print(f"[KAFKA] Event emitted: {event.event_type}")
        except Exception as e:
            print(f"[KAFKA] Failed to emit event {event.event_type}: {e}")

# Global instance
producer = KafkaProducer()
