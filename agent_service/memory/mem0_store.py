import os
from mem0 import Memory

class Mem0Store:
    def __init__(self):
        # Configuration for Mem0
        # Using PostgreSQL for long-term storage
        db_url = os.getenv("DATABASE_URL", "postgresql://urpave:urpave_password@localhost:5432/urpave_db")
        
        # Configuration for Mem0 using Gemini
        google_api_key = os.getenv("GOOGLE_API_KEY")
        fallback_mode = os.getenv("AGENT_FALLBACK_MODE", "true").lower() == "true"
        
        config = {
            "vector_store": {
                "provider": "qdrant",
                "config": {
                    "path": os.path.join(os.getcwd(), "memory_data", "qdrant"),
                }
            },
            "llm": {
                "provider": "google",
                "config": {
                    "model": "gemini-1.5-flash",
                    "api_key": google_api_key,
                }
            },
            "embedder": {
                "provider": "google",
                "config": {
                    "model": "models/embedding-001",
                    "api_key": google_api_key,
                }
            }
        }
        
        self.memory_enabled = google_api_key is not None and len(google_api_key) > 10
        self.memory = None

        if not self.memory_enabled:
            # Silence warning if we are using Ollama or other local provider
            # print("WARNING: GOOGLE_API_KEY missing for Mem0. Memory will be disabled.")
            return
        
        try:
            # Pass the config to Memory
            self.memory = Memory.from_config(config)
            # print("INFO: Mem0 Memory initialized with Gemini.")
        except Exception as e:
            print(f"ERROR: Error initializing Mem0: {e}")
            self.memory_enabled = False
            self.memory = None

    def add(self, message, user_id, metadata=None):
        if self.memory:
            return self.memory.add(message, user_id=user_id, metadata=metadata)
        return None

    def search(self, query, user_id):
        if self.memory:
            return self.memory.search(query, user_id=user_id)
        return []

    def get_all(self, user_id):
        if self.memory:
            return self.memory.get_all(user_id=user_id)
        return []

    def delete_all(self, user_id):
        if self.memory:
            return self.memory.delete_all(user_id=user_id)
        return None
