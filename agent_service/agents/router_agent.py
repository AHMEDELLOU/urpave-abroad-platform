def route_request(message: str, history: list = None, state: dict = None):
    msg = message.lower()
    if state and state.get('intent') == 'university_recommendation':
        return 'university_recommendation', 'university_recommender_agent'
        
    if any(w in msg for w in ['hello', 'hi', 'hey', 'greeting']): return 'greeting', 'student_advisor_agent'
    elif 'document' in msg or 'checklist' in msg: return 'document_help', 'document_checker_agent'
    elif 'visa' in msg: return 'visa_question', 'visa_guidance_agent'
    elif 'university' in msg or 'program' in msg or 'study' in msg or 'medicine' in msg or 'engineering' in msg or 'degree' in msg: return 'university_recommendation', 'university_recommender_agent'
    elif 'pay' in msg or 'fee' in msg or 'budget' in msg: return 'payment_help', 'payment_support_agent'
    elif 'status' in msg or 'application' in msg: return 'application_help', 'student_advisor_agent'
    elif 'admin' in msg or 'review' in msg or 'summarize' in msg: return 'admin_review', 'admin_assistant_agent'
    elif 'human' in msg or 'agent' in msg or 'support' in msg or 'help' in msg: return 'support_human', 'support_handoff_agent'
    else: return 'fallback', 'student_advisor_agent'
