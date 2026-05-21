# LLM Selection
## Comparison
- Llama 3.1 8B via Ollama: Great answer quality, easy local deployment.
- Mistral 7B via Ollama: Good speed, moderate multilingual ability.
- Qwen2.5 7B via Ollama: Excellent multilingual and coding, low memory.

## Choice
Ollama + Llama 3.1 8B is chosen for local Docker development because:
- Ollama is easier for local isolated deployment.
- vLLM is better for production high throughput.
- llama.cpp is lighter but less convenient for API development.
