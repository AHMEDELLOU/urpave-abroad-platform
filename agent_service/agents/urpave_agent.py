from typing import TypedDict, List, Dict, Any
import json
import os
from langgraph.graph import StateGraph, END
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import BaseMessage, HumanMessage, AIMessage, SystemMessage
from memory.mem0_store import Mem0Store
from knowledge.country_requirements import COUNTRY_REQUIREMENTS

class AgentState(TypedDict):
    user_id: str
    messages: List[BaseMessage]
    memory_context: str
    reasoning: Dict[str, str]
    current_stage: str
    intent: str
    final_response: str
    needs_human: bool

class UrpaveAgent:
    def __init__(self):
        self.api_key = os.getenv("GOOGLE_API_KEY")
        self.ai_enabled = self.api_key is not None and len(self.api_key) > 10
        self.llm = None
        
        if not self.ai_enabled:
            print("WARNING: GOOGLE_API_KEY not found or invalid. AI features will be disabled. Fallback mode active.")
        
        self.memory_store = Mem0Store()
        self.graph = self._build_graph()

    def _get_llm(self):
        """Lazy-load the LLM only when needed."""
        if self.llm is not None:
            return self.llm
        
        if not self.ai_enabled:
            raise ValueError("AI is disabled due to missing GOOGLE_API_KEY")
            
        try:
            self.llm = ChatGoogleGenerativeAI(
                model="gemini-1.5-flash",
                google_api_key=self.api_key,
                temperature=0
            )
            return self.llm
        except Exception as e:
            self.ai_enabled = False
            print(f"ERROR: Error initializing Gemini: {e}")
            raise e

    def _build_graph(self):
        builder = StateGraph(AgentState)
        
        builder.add_node("retrieve_memory", self.node_retrieve_memory)
        builder.add_node("reasoning", self.node_reasoning)
        builder.add_node("generate_response", self.node_generate_response)
        builder.add_node("update_memory", self.node_update_memory)
        
        builder.set_entry_point("retrieve_memory")
        builder.add_edge("retrieve_memory", "reasoning")
        builder.add_edge("reasoning", "generate_response")
        builder.add_edge("generate_response", "update_memory")
        builder.add_edge("update_memory", END)
        
        return builder.compile()

    def node_retrieve_memory(self, state: AgentState):
        user_id = state["user_id"]
        memories = self.memory_store.get_all(user_id)
        context = "\n".join([m['text'] for m in memories]) if memories else "New student. No history."
        return {"memory_context": context}

    def node_reasoning(self, state: AgentState):
        user_msg = state["messages"][-1].content
        context = state["memory_context"]
        
        system_prompt = """
        You are the reasoning core of Urpave Abroad's AI. 
        Analyze the student's message and history.
        Answer these three internal questions:
        1. What does the student actually need right now?
        2. What do I already know about this student (name, country, stage)?
        3. What is the single most useful thing I can tell them?

        Also, identify the student's stage: [just asking, researching, applying, admitted, arriving].
        Identify intent: [general, document_check, visa_help, university_info].
        
        Output valid JSON only with keys: "need", "known", "useful", "stage", "intent".
        """
        
        prompt = f"Memory Context:\n{context}\n\nStudent Message: {user_msg}"
        
        try:
            llm = self._get_llm()
            res = llm.invoke([
                SystemMessage(content=system_prompt),
                HumanMessage(content=prompt)
            ])
            data = json.loads(res.content)
            return {
                "reasoning": data,
                "current_stage": data.get("stage", "researching"),
                "intent": data.get("intent", "general")
            }
        except Exception as e:
            print(f"ERROR: Reasoning error: {e}")
            return {
                "reasoning": {"need": "help", "known": "minimal", "useful": "general support"},
                "current_stage": "researching",
                "intent": "general"
            }

    def node_generate_response(self, state: AgentState):
        reasoning = state["reasoning"]
        context = state["memory_context"]
        user_msg = state["messages"][-1].content
        stage = state["current_stage"]
        intent = state["intent"]
        
        # Document Checklist Generation
        doc_checklist = ""
        if intent == "document_check" or "document" in user_msg.lower():
            # Find country in msg or context
            country = "russia" # Default
            for c in COUNTRY_REQUIREMENTS.keys():
                if c in user_msg.lower() or c in context.lower():
                    country = c
                    break
            
            reqs = COUNTRY_REQUIREMENTS.get(country, COUNTRY_REQUIREMENTS["russia"])
            # Determine if specific type (medicine, etc)
            is_med = "medicine" in user_msg.lower() or "medical" in user_msg.lower() or "medicine" in context.lower()
            docs = reqs["medicine"] if is_med else reqs["general"]
            
            doc_checklist = f"\n📋 Your {country.capitalize()} Application Checklist:\n"
            for d in docs:
                # We'd check memory here to see if doc is 'confirmed'
                status = "✅" if d.lower() in context.lower() else "❌"
                doc_checklist += f"{status} {d}\n"
            doc_checklist += f"📌 Next step: {reqs.get('notes', 'Prepare your documents.')}\n"

        system_rules = f"""
        Identity: Aira, Urpave Abroad advisor.
        Tone: Warm but professional, knowledgeable friend.
        
        Rules:
        - NEVER guarantee admission or visa approval.
        - ALWAYS include: "Please note: final decisions on admission and visas are made by universities and official authorities. We support your process but cannot guarantee outcomes."
        - Keep response under 200 words.
        - Use numbered steps for processes.
        - Use checklist format (✅ ❌ ⚠️ 📌) for documents.
        - NO filler (No "Great question!", "Certainly!").
        - Ask exactly ONE follow-up question if needed.
        - End with a clear next step.
        - Current Journey Stage: {stage}
        """
        
        prompt = f"""
        Internal Reasoning: {json.dumps(reasoning)}
        Memories: {context}
        {doc_checklist}
        
        Student: {user_msg}
        """
        
        llm = self._get_llm()
        res = llm.invoke([
            SystemMessage(content=system_rules),
            HumanMessage(content=prompt)
        ])
        
        return {"final_response": res.content}

    def node_update_memory(self, state: AgentState):
        user_id = state["user_id"]
        user_msg = state["messages"][-1].content
        agent_reply = state["final_response"]
        
        # Save interaction to Mem0
        self.memory_store.add(f"Student: {user_msg}\nAgent: {agent_reply}", user_id)
        return {}

    async def run(self, user_id: str, message: str):
        # If AI is disabled, use rule-based fallback
        if not self.ai_enabled:
            return self._fallback_response(message)

        state = {
            "user_id": user_id,
            "messages": [HumanMessage(content=message)],
            "memory_context": "",
            "reasoning": {},
            "current_stage": "",
            "intent": "",
            "final_response": "",
            "needs_human": False
        }
        try:
            return await self.graph.ainvoke(state)
        except Exception as e:
            print(f"ERROR: Agent graph error: {e}")
            return self._fallback_response(message)

    def _fallback_response(self, message: str):
        """Rule-based fallback for when AI is disabled."""
        msg = message.lower()
        reply = "I'm Aira, your Urpave Abroad assistant. "
        intent = "general"
        
        if "document" in msg or "check" in msg:
            reply += "You can check your required documents in your profile. Generally, you need a passport, transcripts, and medical certificates for Russia."
            intent = "document_check"
        elif "visa" in msg:
            reply += "Student visas for Russia require an invitation letter from the university. We'll guide you once you're admitted."
            intent = "visa_help"
        elif "university" in msg or "recommend" in msg:
            reply += "We recommend top Russian universities based on your budget and field of study. Check the 'Universities' tab for more."
            intent = "university_info"
        elif "hello" in msg or "hi" in msg:
            reply = "Hi! I’m Aira, your Urpave Abroad AI assistant. I can help with study options in Russia, documents, visa steps, payments, appointments, and application tracking."
            intent = "greeting"
        else:
            reply += "I'm currently in basic mode. How can I help you with your application to Russia?"
        
        return {
            "final_response": reply,
            "intent": intent,
            "current_stage": "researching",
            "reasoning": {"fallback": True},
            "needs_human": False
        }
