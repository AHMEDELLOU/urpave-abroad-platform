def process(message: str, state: dict):
    msg_lower = message.lower()
    
    if not state.get('preferred_field'):
        if any(w in msg_lower for w in ['medicine', 'medical', 'doctor']):
            state['preferred_field'] = 'Medicine'
        elif any(w in msg_lower for w in ['engineering', 'engineer', 'it', 'tech']):
            state['preferred_field'] = 'Engineering/IT'
        elif any(w in msg_lower for w in ['business', 'management', 'finance']):
            state['preferred_field'] = 'Business'
            
    if not state.get('preferred_field'):
        return "Sure. What field do you want to study in Russia? Medicine, Engineering, IT, Business, or another field?"
    
    if not state.get('language_preference'):
        if any(w in msg_lower for w in ['english', 'russian']):
            state['language_preference'] = 'English' if 'english' in msg_lower else 'Russian'
        if not state.get('language_preference'):
            return f"Great choice. {state['preferred_field']} is popular in Russia. Do you prefer English-taught programs or Russian language preparation first?"
            
    if not state.get('budget'):
        if any(w in msg_lower for w in ['low', 'medium', 'high', 'cheap', 'budget', 'k']):
            state['budget'] = 'Medium'
        if not state.get('budget'):
            return "Perfect. What is your approximate yearly tuition budget?"
            
    state['intent'] = None
    return f"Based on your interest in {state['preferred_field']}, {state.get('language_preference', 'English')}-taught programs, and {state.get('budget', 'Medium')} budget, I recommend:\n1. General {state['preferred_field']} programs in Moscow\n2. Top universities in Kazan\n3. Preparatory + Degree path in Saint Petersburg"
