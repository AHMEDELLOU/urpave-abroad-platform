from typing import List, Dict, Any
import time

class ChatMemory:
    def __init__(self, max_history: int = 10):
        self.history: Dict[str, List[Dict[str, Any]]] = {}
        self.max_history = max_history

    def add_message(self, user_id: str, role: str, content: str):
        """Add a message to the student's conversation history."""
        if user_id not in self.history:
            self.history[user_id] = []
        
        self.history[user_id].append({
            "role": role,
            "content": content,
            "timestamp": time.time()
        })
        
        # Keep only the last N messages
        if len(self.history[user_id]) > self.max_history * 2: # Role pairs
            self.history[user_id] = self.history[user_id][-self.max_history * 2:]

    def get_history(self, user_id: str) -> List[Dict[str, str]]:
        """Get the recent conversation history for a student."""
        full_history = self.history.get(user_id, [])
        # Return only role and content for the LLM
        return [{"role": m["role"], "content": m["content"]} for m in full_history]

    def clear_history(self, user_id: str):
        """Clear history for a specific student."""
        if user_id in self.history:
            del self.history[user_id]
