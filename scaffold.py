import os

microservices = [
    "api_gateway",
    "auth_service",
    "application_service",
    "document_service",
    "university_service",
    "notification_service",
    "agent_service",
    "recommendation_service"
]

dockerfile_template = """FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
"""

main_py_template = """from fastapi import FastAPI
import os

app = FastAPI(title="{service_name}", version="1.0.0")

@app.get("/health")
def health_check():
    return {{"status": "ok", "service": "{service_name}"}}

@app.get("/")
def read_root():
    return {{"message": "Welcome to {service_name}"}}
"""

requirements_template = """fastapi
uvicorn
pydantic
"""

os.makedirs("docs", exist_ok=True)

for ms in microservices:
    os.makedirs(ms, exist_ok=True)
    with open(f"{ms}/Dockerfile", "w") as f:
        f.write(dockerfile_template)
    with open(f"{ms}/main.py", "w") as f:
        f.write(main_py_template.format(service_name=ms))
    with open(f"{ms}/requirements.txt", "w") as f:
        reqs = requirements_template
        if ms == "agent_service":
            reqs += "langchain\nlanggraph\nollama\n"
        if ms == "auth_service":
            reqs += "pyjwt\npasslib\nbcrypt\n"
        if ms == "recommendation_service":
            reqs += "scikit-learn\npandas\n"
        if ms != "api_gateway":
            reqs += "confluent-kafka\nredis\n"
        # Database connectors
        if ms in ["auth_service", "application_service", "university_service"]:
            reqs += "sqlalchemy\npsycopg2-binary\n"
        if ms == "document_service":
            reqs += "pymongo\nboto3\n"
        f.write(reqs)

print("Scaffolding complete.")
