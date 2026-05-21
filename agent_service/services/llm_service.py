import os
import httpx
from langchain_ollama import ChatOllama
from langchain_core.messages import SystemMessage, HumanMessage, AIMessage
from typing import List, Dict, Any, Optional

class LLMService:
    def __init__(self):
        self.model = os.getenv("OLLAMA_MODEL", "qwen2.5:7b")
        self.base_url = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
        self.llm = None
        self._is_online = False

    async def check_health(self) -> Dict[str, Any]:
        """Check if Ollama is running and the model is available."""
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(f"{self.base_url}/api/tags", timeout=3.0)
                if response.status_code == 200:
                    models = response.json().get("models", [])
                    model_exists = any(
                        m.get("name") == self.model or 
                        m.get("name") == f"{self.model}:latest" or
                        m.get("name").startswith(self.model)
                        for m in models
                    )
                    
                    if model_exists:
                        self._is_online = True
                        return {
                            "status": "online",
                            "agent": True,
                            "ollama": True,
                            "model": self.model
                        }
                    else:
                        return {
                            "status": "degraded",
                            "agent": True,
                            "ollama": True,
                            "model_missing": True,
                            "mode": "fallback",
                            "error": f"Model {self.model} not found"
                        }
        except Exception as e:
            self._is_online = False
            return {
                "status": "degraded",
                "agent": True,
                "ollama": False,
                "mode": "fallback",
                "error": str(e)
            }
        
        self._is_online = False
        return {"status": "degraded", "agent": True, "ollama": False, "mode": "fallback"}

    def get_llm(self):
        """Get the ChatOllama instance."""
        if not self.llm:
            try:
                self.llm = ChatOllama(
                    model=self.model,
                    base_url=self.base_url,
                    temperature=0.7
                )
            except Exception:
                return None
        return self.llm

    async def generate_response(self, system_prompt: str, user_message: str, history: List[Dict[str, str]] = None) -> str:
        """Generate a response using Ollama, with rule-based fallback."""
        health = await self.check_health()
        
        if health["status"] == "online":
            try:
                messages = [SystemMessage(content=system_prompt)]
                if history:
                    for msg in history:
                        if msg["role"] == "user":
                            messages.append(HumanMessage(content=msg["content"]))
                        elif msg["role"] == "assistant":
                            messages.append(AIMessage(content=msg["content"]))
                
                messages.append(HumanMessage(content=user_message))
                
                llm = self.get_llm()
                if llm:
                    response = await llm.ainvoke(messages)
                    return response.content
            except Exception as e:
                print(f"Ollama Error: {e}, falling back...")
        
        # Rule-based fallback
        return self._get_fallback_reply(user_message)

    def _get_fallback_reply(self, message: str) -> str:
        msg = message.lower()
        if any(word in msg for word in ["hi", "hello", "hey"]):
            return "Hi there! I'm Aira, your Urpave assistant. I'm currently running in basic mode, but I can still help you with study options, visas, and documents for Russia. How can I help?"
        if "document" in msg:
            return "For Russian universities, you typically need: 1. Passport (valid for 18+ months), 2. Notarized translation of your transcripts, 3. Medical certificates (HIV/AIDS and health check). Can I help with anything else?"
        if "visa" in msg:
            return "Student visas for Russia require an invitation letter from the university. The process takes 3-5 weeks after admission. Would you like to know about the requirements?"
        if any(word in msg for word in ["university", "universities", "recommend"]):
            return "We recommend top universities in Moscow, Saint Petersburg, Kazan, and Tomsk based on your budget and field of study. What are you planning to study?"
        if "pay" in msg or "cost" in msg or "fee" in msg:
            return "Tuition fees in Russia range from $2,000 to $6,000 per year depending on the program. You can pay via Swift transfer or local bank methods. Do you have a specific budget?"
        if "appointment" in msg:
            return "You can book a consultation or visa appointment through our dashboard's 'Appointments' section. Would you like me to guide you there?"
        if "human" in msg or "person" in msg or "escalate" in msg:
            return "I've noted that you'd like to speak with a human advisor. You can reach us at contact@urpave.com or via WhatsApp at +7... One of our experts will get back to you shortly."
            
        return "I'm Aira, and I'm currently in basic mode. I can help with study options, visas, or documents for Russia. What would you like to know more about?"
