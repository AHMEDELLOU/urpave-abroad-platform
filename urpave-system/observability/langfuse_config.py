import os
from langfuse import Langfuse

def get_langfuse():
    """
    Returns an initialized Langfuse client.
    Requires LANGFUSE_PUBLIC_KEY, LANGFUSE_SECRET_KEY, and LANGFUSE_HOST in the environment.
    """
    return Langfuse(
        public_key=os.getenv("LANGFUSE_PUBLIC_KEY"),
        secret_key=os.getenv("LANGFUSE_SECRET_KEY"),
        host=os.getenv("LANGFUSE_HOST", "https://cloud.langfuse.com")
    )

def trace_agent_call(agent_name: str, session_id: str, input_data: dict, output_data: dict):
    """
    Logs an agent call to Langfuse for tracing and observability.
    """
    langfuse = get_langfuse()
    trace = langfuse.trace(
        name=f"{agent_name}_execution",
        session_id=session_id,
        input=input_data
    )
    trace.update(output=output_data)
    langfuse.flush()
