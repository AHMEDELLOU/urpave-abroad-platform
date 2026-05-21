import uuid
import json
from datetime import datetime
from typing import Dict, Any, Optional
from pydantic import BaseModel, Field

class CloudEvent(BaseModel):
    event_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    event_type: str
    actor_id: str
    actor_role: str = "system"
    entity_type: str
    entity_id: str
    timestamp: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    payload: Dict[str, Any] = {}

    def to_dict(self) -> Dict[str, Any]:
        return self.dict()

    def to_json(self) -> str:
        return json.dumps(self.to_dict())
