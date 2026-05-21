# Urpave Abroad

Urpave Abroad is a study abroad consulting platform microservices project.

## Requirements

- Docker
- Docker Compose

## Quick Start (Local Development)

This setup uses **Gemini 1.5 Flash** for the AI Agent and runs services natively for the best development experience.

### 1. Prerequisites
- **Bun** (for frontend)
- **Python 3.11+** (for backend)
- **Gemini API Key**: Get one for free at [aistudio.google.com](https://aistudio.google.com/)

### 2. Setup Environment
```bash
cp .env.example .env
# Open .env and add your GOOGLE_API_KEY
```

### 3. Run Everything
From the root directory:
```powershell
bun install
bun run dev
```

## Local URLs
- **Student App**: http://localhost:5173
- **Admin App**: http://localhost:5174
- **API Gateway**: http://localhost:8001/docs
- **AI Agent**: http://localhost:8010/docs

## AI Agent (Aira)

The AI Agent is powered by **Ollama** running locally with the **Qwen2.5 7B** model.

### Why Qwen2.5 7B?

| Model | Size | Multilingual | Performance | Best For |
|-------|------|--------------|-------------|----------|
| **Qwen2.5:7b** | 7B | ⭐⭐⭐⭐⭐ | High | **Global Support (Arabic, Russian, etc.)** |
| Llama 3.1:8b | 8B | ⭐⭐⭐⭐ | High | General Reasoning |
| Mistral:7b | 7B | ⭐⭐⭐ | Medium | Fast, simple tasks |

**Reasoning for Selection:**
- **Superior Multilingual Support**: Qwen2.5 excels at handling non-Latin scripts (Arabic, Cyrillic) which is critical for students from diverse backgrounds applying to Russia.
- **Lightweight**: Fits comfortably on standard local development machines (8GB+ RAM).
- **Recent Architecture**: Better instruction following and context handling than older 7B models.

### Setup Ollama
1. Install [Ollama](https://ollama.com/).
2. Run `ollama pull qwen2.5:7b`.
3. Ensure Ollama is running (`ollama serve`).

## Documentation
Full documentation including C4 diagrams and sequence diagrams can be found in the `/docs` directory.
