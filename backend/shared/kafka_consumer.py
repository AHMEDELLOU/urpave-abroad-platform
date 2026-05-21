import os
import json
import asyncio
from aiokafka import AIOKafkaConsumer
from typing import List, Callable, Awaitable

class KafkaConsumer:
    def __init__(self, topics: List[str], group_id: str):
        self.bootstrap_servers = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
        self.topics = topics
        self.group_id = group_id
        self.consumer = None
        self._running = False

    async def start(self, callback: Callable[[dict], Awaitable[None]]):
        try:
            self.consumer = AIOKafkaConsumer(
                *self.topics,
                bootstrap_servers=self.bootstrap_servers,
                group_id=self.group_id,
                value_deserializer=lambda m: json.loads(m.decode('utf-8'))
            )
            await self.consumer.start()
            self._running = True
            print(f"[KAFKA] Consumer {self.group_id} started on topics {self.topics}")
            
            try:
                async for msg in self.consumer:
                    await callback(msg.value)
            finally:
                await self.consumer.stop()
        except Exception as e:
            print(f"[KAFKA] Consumer error: {e}")

    async def stop(self):
        self._running = False
        if self.consumer:
            await self.consumer.stop()
