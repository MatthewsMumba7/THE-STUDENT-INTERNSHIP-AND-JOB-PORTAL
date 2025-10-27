// src/services/api.js
const API_BASE_URL = (import.meta?.env?.VITE_API_URL || 'http://localhost:4000') + '/api';


export const apiCall = async (endpoint, options = {}) => {
  try {
    const token = localStorage.getItem('token');
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers,
      ...options,
    });

    if (!response.ok) {
      
      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('userType');
        window.location.href = '/login';
        throw new Error('Authentication failed');
      }
      
      
      if (response.status >= 500) {
        const errorText = await response.text();
        console.error('Server error:', errorText);
        throw new Error('Server error occurred. Please try again later.');
      }
      
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('API call error:', error.message);
    
    // Return empty data for specific endpoints on server errors to prevent UI breakage
    if (error.message.includes('500') || error.message.includes('Server error')) {
      if (endpoint.includes('/applications') || endpoint.includes('/internships')) {
        return [];
      }
      if (endpoint.includes('/profile')) {
        return {};
      }
    }
    
    throw error;
  }
};

// ==================== AUTH API ====================
export const authAPI = {
  login: (credentials) =>
    apiCall('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),
  register: (userData) =>
    apiCall('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    }),
  getProfile: () => apiCall('/auth/profile'),
  updateProfile: (profileData) =>
    apiCall('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    }),
  changePassword: (passwordData) =>
    apiCall('/auth/change-password', {
      method: 'PUT',
      body: JSON.stringify(passwordData),
    }),
  verifyToken: () => apiCall('/auth/verify'),
};

// ==================== STUDENTS API ====================
export const studentAPI = {
  getAll: () => apiCall('/students'),
  getById: (id) => apiCall(`/students/${id}`),
  create: (studentData) =>
    apiCall('/students', {
      method: 'POST',
      body: JSON.stringify(studentData),
    }),
};

// ==================== INTERNSHIPS API ====================
export const internshipAPI = {
  getAll: () => apiCall('/internships'),
  getById: (id) => apiCall(`/internships/${id}`),
  create: (internshipData) =>
    apiCall('/internships', {
      method: 'POST',
      body: JSON.stringify(internshipData),
    }),
  update: (id, internshipData) =>
    apiCall(`/internships/${id}`, {
      method: 'PUT',
      body: JSON.stringify(internshipData),
    }),
  delete: (id) =>
    apiCall(`/internships/${id}`, {
      method: 'DELETE',
    }),
};

// ==================== EMPLOYERS API ====================
export const employerAPI = {
  getAll: () => apiCall('/employers'),
  register: (employerData) =>
    apiCall('/employers/register', {
      method: 'POST',
      body: JSON.stringify(employerData),
    }),
  login: (credentials) =>
    apiCall('/employers/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),
  getProfile: () => apiCall('/employers/profile'),
  updateProfile: (profileData) =>
    apiCall('/employers/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    }),
  getMyInternships: () => apiCall('/employers/internships'),
  getMyApplications: () => apiCall('/employers/applications'),
  getDashboardStats: () => apiCall('/employers/dashboard/stats'),
  getRecentApplications: () => apiCall('/employers/dashboard/recent-applications'),
};

// ==================== APPLICATIONS API ====================
export const applicationAPI = {
  getAll: () => apiCall('/applications'),
  getByStudent: (studentId) => apiCall(`/applications/student/${studentId}`),
  getById: (id) => apiCall(`/applications/${id}`),
  create: (appData) =>
    apiCall('/applications', {
      method: 'POST',
      body: JSON.stringify(appData),
    }),
  updateStatus: (id, status) =>
    apiCall(`/applications/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    }),
  getEmployerApplications: () => apiCall('/applications/employer'),
  getApplicationDetails: (id) => apiCall(`/applications/${id}/details`),
  getApplicationsByInternship: (internshipId) => 
    apiCall(`/applications/internship/${internshipId}`),
};

// ==================== ADMIN API ====================
export const adminAPI = {
  getSummary: () => apiCall('/admin/summary'),
  getUsers: () => apiCall('/admin/users'),
  toggleUserActive: (role, userId, active) =>
    apiCall(`/admin/users/${role}/${userId}/active`, {
      method: 'PUT',
      body: JSON.stringify({ active }),
    }),
  toggleEmployerVerification: (id, verified) =>
    apiCall(`/admin/users/employer/${id}/verify`, {
      method: 'PUT',
      body: JSON.stringify({ verified }),
    }),
  getJobs: () => apiCall('/admin/jobs'),
  toggleJobActive: (id, is_active) =>
    apiCall(`/admin/jobs/${id}/active`, {
      method: 'PUT',
      body: JSON.stringify({ is_active }),
    }),
};

// ==================== RESUME ANALYZER API ====================
export const resumeAPI = {
  analyze: (resumeData) =>
    apiCall('/analyzer/analyze', {
      method: 'POST',
      body: JSON.stringify(resumeData),
    }),
  uploadResume: (formData) =>
    apiCall('/analyzer/upload', {
      method: 'POST',
      body: formData,
    }),
  getAnalysis: (id) => apiCall(`/analyzer/analysis/${id}`),
  getStudentResume: (studentId) => apiCall(`/analyzer/student/${studentId}`),
};