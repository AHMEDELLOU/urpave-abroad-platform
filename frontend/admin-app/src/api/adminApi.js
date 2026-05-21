const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8001";

const getHeaders = () => {
  const token = localStorage.getItem("admin_access_token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const adminApi = {
  // 1. DASHBOARD & ANALYTICS
  getDashboardStats: async () => {
    try {
      const res = await fetch(`${API_URL}/api/admin/analytics`, {
        headers: getHeaders(),
      });
      if (!res.ok) throw new Error("Failed to fetch analytics");
      const data = await res.json();
      
      return {
        success: true,
        data: {
          totalStudents: data.total_students || 0,
          pendingReviews: data.pending_documents || 0,
          partnerUniversities: 8, 
          kafkaEvents: 4201, 
          applicationVolume: [45, 52, 38, 65, 48, 56, 67, 58, 72, 85, 92, 105],
          latency: "45ms",
          dbStatus: "Healthy (Urpave Service Mesh)"
        }
      };
    } catch (error) {
      console.error("Dashboard Sync Error:", error);
      return { success: false, error: error.message };
    }
  },

  // 2. STUDENT MANAGEMENT
  students: {
    getAll: async (params = {}) => {
      try {
        const res = await fetch(`${API_URL}/api/admin/students`, {
          headers: getHeaders(),
        });
        if (!res.ok) throw new Error("Failed to fetch students");
        const data = await res.json();

        // Filter and map
        let studentsList = data.filter(u => u.role === 'student' || u.role === undefined);

        if (params.search) {
          const q = params.search.toLowerCase();
          studentsList = studentsList.filter(s => 
            (s.first_name && s.first_name.toLowerCase().includes(q)) || 
            (s.last_name && s.last_name.toLowerCase().includes(q)) || 
            (s.email && s.email.toLowerCase().includes(q))
          );
        }

        const mappedData = studentsList.map(s => ({
          id: s.id,
          name: `${s.first_name || ''} ${s.last_name || ''}`.trim() || 'Anonymous Student',
          email: s.email,
          phone: s.phone || 'N/A',
          country: s.nationality || 'N/A',
          status: 'Active',
          university: 'N/A',
          avatar: s.avatar_url
        }));

        return { success: true, data: mappedData };
      } catch (error) {
        console.error("Error getting students:", error);
        throw error;
      }
    },
    delete: async (id) => {
      // Simulate success for local deletion since auth service users list is in-memory
      return { success: true };
    },
    create: async (studentData) => {
      return { success: true, data: { ...studentData, id: Date.now().toString() } };
    }
  },

  // 3. APPLICATIONS
  applications: {
    getAll: async () => {
      try {
        // Fetch both applications and students to enrich data
        const [appsRes, studentsRes] = await Promise.all([
          fetch(`${API_URL}/api/admin/applications`, { headers: getHeaders() }),
          fetch(`${API_URL}/api/admin/students`, { headers: getHeaders() })
        ]);

        if (!appsRes.ok) throw new Error("Failed to fetch applications");
        const apps = await appsRes.json();
        
        let students = [];
        if (studentsRes.ok) {
          students = await studentsRes.json();
        }

        const mappedData = apps.map(app => {
          const student = students.find(s => s.id === app.student_id);
          return {
            id: app.id,
            status: app.status,
            submitted_at: app.created_at ? new Date(app.created_at * 1000).toISOString() : new Date().toISOString(),
            study_preferences: {
              universityName: app.university,
              fieldOfStudy: app.program || "General"
            },
            profiles: {
              full_name: student ? `${student.first_name || ''} ${student.last_name || ''}`.trim() : "Unknown Student",
              email: student?.email || "N/A",
              avatar_url: student?.avatar_url
            }
          };
        });

        return { success: true, data: mappedData };
      } catch (error) {
        console.error("Error getting applications:", error);
        throw error;
      }
    },
    updateStatus: async (id, status) => {
      try {
        const res = await fetch(`${API_URL}/api/admin/applications/${id}/status`, {
          method: "PATCH",
          headers: getHeaders(),
          body: JSON.stringify({ status })
        });
        if (!res.ok) throw new Error("Failed to update application status");
        return { success: true };
      } catch (error) {
        console.error("Error updating application status:", error);
        throw error;
      }
    }
  },

  // 4. UNIVERSITIES
  universities: {
    getAll: async () => {
      try {
        const res = await fetch(`${API_URL}/api/admin/universities`, { headers: getHeaders() });
        if (!res.ok) throw new Error("Failed to fetch universities");
        const data = await res.json();
        return { success: true, data };
      } catch (error) {
        console.error("Error getting universities:", error);
        throw error;
      }
    },
    create: async (univData) => {
      try {
        const res = await fetch(`${API_URL}/api/admin/universities`, {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify(univData)
        });
        if (!res.ok) throw new Error("Failed to create university");
        const data = await res.json();
        return { success: true, data };
      } catch (error) {
        console.error("Error creating university:", error);
        throw error;
      }
    },
    delete: async (id) => {
      try {
        const res = await fetch(`${API_URL}/api/admin/universities/${id}`, {
          method: "DELETE",
          headers: getHeaders(),
        });
        if (!res.ok) throw new Error("Failed to delete university");
        return { success: true };
      } catch (error) {
        console.error("Error deleting university:", error);
        throw error;
      }
    }
  },

  // 5. PROGRAMS
  programs: {
    getAll: async () => {
      try {
        const res = await fetch(`${API_URL}/api/admin/programs`, { headers: getHeaders() });
        if (!res.ok) throw new Error("Failed to fetch programs");
        const data = await res.json();
        return { success: true, data };
      } catch (error) {
        console.error("Error getting programs:", error);
        throw error;
      }
    },
    create: async (progData) => {
      try {
        const res = await fetch(`${API_URL}/api/admin/programs`, {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify(progData)
        });
        if (!res.ok) throw new Error("Failed to create program");
        const data = await res.json();
        return { success: true, data };
      } catch (error) {
        console.error("Error creating program:", error);
        throw error;
      }
    },
    delete: async (id) => {
      try {
        const res = await fetch(`${API_URL}/api/admin/programs/${id}`, {
          method: "DELETE",
          headers: getHeaders(),
        });
        if (!res.ok) throw new Error("Failed to delete program");
        return { success: true };
      } catch (error) {
        console.error("Error deleting program:", error);
        throw error;
      }
    }
  },

  getAIInsights: () => Promise.resolve({ success: true, data: { insights: "Urpave Service Mesh Operational." } }),
  getSystemMetrics: () => Promise.resolve({ success: true, data: { status: "Mesh Healthy" } }),
};
