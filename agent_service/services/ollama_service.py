import os
import httpx
import json
from typing import Dict, Any, Optional

class OllamaService:
    def __init__(self):
        # Ensure no trailing slash
        self.base_url = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434").rstrip('/')
        self.model = os.getenv("OLLAMA_MODEL", "qwen2.5:7b")
        self.fallback_mode = os.getenv("AGENT_FALLBACK_MODE", "true").lower() == "true"
        # print(f"[OLLAMA] Initialized with {self.base_url} and model {self.model}")

    async def check_health(self) -> Dict[str, Any]:
        """Check if Ollama is reachable and model is available."""
        # On Windows, try localhost then fallback to 127.0.0.1 explicitly if it fails
        urls_to_try = [f"{self.base_url}/api/tags"]
        if "localhost" in self.base_url:
            urls_to_try.append(self.base_url.replace("localhost", "127.0.0.1") + "/api/tags")

        data = None
        for url in urls_to_try:
            try:
                async with httpx.AsyncClient(timeout=3.0) as client:
                    response = await client.get(url)
                    if response.status_code == 200:
                        data = response.json()
                        # Update base_url to the working one (e.g. if 127.0.0.1 worked)
                        if "127.0.0.1" in url and "localhost" in self.base_url:
                            self.base_url = self.base_url.replace("localhost", "127.0.0.1")
                        break
            except Exception as e:
                continue

        if data is not None:
            models = data.get("models", [])
            
            # Find exact model or a sibling model of the same family
            matched_model = None
            
            # 1. Look for exact match
            for m in models:
                name = m.get("name", "")
                if name == self.model or name == f"{self.model}:latest":
                    matched_model = name
                    break
            
            # 2. Look for family match (e.g. both start with qwen2.5)
            if not matched_model:
                family_prefix = self.model.split(':')[0]
                for m in models:
                    name = m.get("name", "")
                    if name.split(':')[0] == family_prefix:
                        matched_model = name
                        break

            # 3. Fallback to any loaded model
            if not matched_model and models:
                matched_model = models[0].get("name")

            if matched_model:
                self.model = matched_model # Set the model to the one that actually exists!
                return {
                    "status": "online",
                    "ollama": True,
                    "model": self.model,
                    "model_available": True
                }
            else:
                return {
                    "status": "degraded",
                    "ollama": True,
                    "model": self.model,
                    "model_available": False,
                    "mode": "fallback"
                }

        return {
            "status": "degraded",
            "ollama": False,
            "model": self.model,
            "model_available": False,
            "mode": "fallback"
        }

    async def generate_response(self, prompt: str, system_prompt: str = "") -> str:
        """Generate response from Ollama using the /api/generate endpoint."""
        url = f"{self.base_url}/api/generate"
        
        payload = {
            "model": self.model,
            "prompt": prompt,
            "stream": False
        }
        
        if system_prompt:
            payload["system"] = system_prompt

        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                response = await client.post(url, json=payload)
                response.raise_for_status()
                data = response.json()
                return data.get("response", "")
        except Exception as e:
            print(f"[OLLAMA] Failed: {str(e)}")
            return self._get_fallback_reply(prompt)

    def _get_fallback_reply(self, message: str) -> str:
        """Rule-based fallback for common queries when LLM is unavailable."""
        msg = message.lower()
        if any(word in msg for word in ["study", "option", "university", "choice"]):
            return "Urpave Abroad offers options in top Russian universities like Moscow State University, Kazan Federal University, and HSE. We cover medicine, engineering, and humanities. What are you interested in studying?"
        if any(word in msg for word in ["document", "requirement", "needed", "list"]):
            return "To apply, you'll need: 1. Passport copy, 2. Academic transcripts, 3. Notarized translations, 4. Health certificates. I can help you prepare these!"
        if any(word in msg for word in ["visa", "invitation", "embassy"]):
            return "The visa process starts after you receive your university invitation. It takes about 3-5 weeks. We handle the full invitation and visa guidance process."
        if any(word in msg for word in ["pay", "cost", "fee", "price"]):
            return "Tuition fees in Russia start from $2,000/year. Urpave service fees are competitive and we offer installment plans. Would you like a detailed quote?"
        if any(word in msg for word in ["human", "support", "person", "advisor"]):
            return "I'll connect you with a human advisor. You can also reach us directly via WhatsApp or the Support page."
            
        return "I'm currently running in fallback mode. I can still help you with study options, documents, visa steps, payments, and support. How can I assist you today?"

# Helper function instance
ollama_instance = None

async def generate_response(message: str, system_prompt: str = "") -> str:
    global ollama_instance
    if not ollama_instance:
        ollama_instance = OllamaService()
    return await ollama_instance.generate_response(message, system_prompt)
