const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8001/api/student';

// Use this file for all student-facing API requests
export const studentApi = {
  getProfile: async () => {
    // Example: GET /api/student/profile
    const response = await fetch(`${API_BASE_URL}/profile`);
    return response.json();
  },
  
  getMyApplications: async () => {
    // Example: GET /api/applications/me
    const response = await fetch(`${API_BASE_URL}/applications/me`);
    return response.json();
  },
  
  getMyDocuments: async () => {
    // Example: GET /api/documents/me
    const response = await fetch(`${API_BASE_URL}/documents/me`);
    return response.json();
  },
  
  getMyPayments: async () => {
    // Example: GET /api/payments/me
    const response = await fetch(`${API_BASE_URL}/payments/me`);
    return response.json();
  },
  
  getMyNotifications: async () => {
    // Example: GET /api/notifications/me
    const response = await fetch(`${API_BASE_URL}/notifications/me`);
    return response.json();
  }
};
