const AGENT_BASE_URL = import.meta.env.VITE_AGENT_URL || 'http://127.0.0.1:8010';

export const agentApi = {
  chat: async (userId, message, history = []) => {
    try {
      const response = await fetch(`${AGENT_BASE_URL}/api/agent/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: userId,
          message: message,
          history: history,
        }),
      });
      if (!response.ok) {
        throw new Error('Agent Service Unreachable');
      }
      return await response.json();
    } catch (error) {
      console.error('Chat API Error:', error);
      throw error;
    }
  },

  getHealth: async () => {
    try {
      const response = await fetch(`${AGENT_BASE_URL}/api/agent/health`);
      if (!response.ok) return { status: 'offline', agent: false };
      return await response.json();
    } catch (error) {
      return { status: 'offline', agent: false };
    }
  },
};
