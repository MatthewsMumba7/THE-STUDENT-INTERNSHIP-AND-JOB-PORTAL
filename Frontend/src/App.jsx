import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Toaster, toast } from "react-hot-toast";
import { useState, useEffect } from "react";
import { authAPI } from "./services/api";

import Login from "./pages/Login";
import Register from "./pages/Register";

import StudentDashboard from "./pages/students/StudentDashboard";
import StudentJobs from "./pages/students/StudentJobs";
import StudentApplications from "./pages/students/StudentApplications";
import StudentProfile from "./pages/students/StudentProfile"; 

import EmployerDashboard from "./pages/employers/EmployerDashboard";
import PostJob from './pages/employers/PostJob';
import PostedJobs from './pages/employers/PostedJobs';
import EmployerAdditionalDetails from "./pages/employers/EmployerAdditionalDetails";
import ManageApplications from "./pages/employers/ManageApplications";
import EmployerProfile from "./pages/employers/EmployerProfile";

import AdminLayout from "./layouts/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminJobs from "./pages/admin/AdminJobs";


// Protected Route Component
const ProtectedRoute = ({ children, allowedUserTypes = [] }) => {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const userType = localStorage.getItem('userType');
  const token = localStorage.getItem('token');

  if (!token || !user) {
    return <Navigate to="/" replace />;
  }

  if (allowedUserTypes.length > 0 && !allowedUserTypes.includes(userType)) {
    toast.error("You don't have permission to access this page.");
    return <Navigate to="/" replace />;
  }

  return children;
};

// Public Route Component (redirects to dashboard only if token verified)
const PublicRoute = ({ children }) => {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const userType = localStorage.getItem('userType');
  const token = localStorage.getItem('token');
  const tokenVerified = localStorage.getItem('tokenVerified') === 'true';

  if (token && user && tokenVerified) {
    switch (userType) {
      case 'student':
        return <Navigate to="/students" replace />;
      case 'employer':
        return <Navigate to="/employers/dashboard" replace />;
      case 'admin':
        return <Navigate to="/admin/dashboard" replace />;
      default:
        return <Navigate to="/" replace />;
    }
  }

  return children;
};

function App() {

  useEffect(() => {
    // Global error handler
    const handleError = (error) => {
      console.error('Global error caught:', error);
    };

    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', handleError);

    return () => {
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleError);
    };
  }, []);

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    const verifyAndSetAuth = async () => {
      try {
        const token = localStorage.getItem('token');
        const user = localStorage.getItem('user');
        if (!token || !user) {
          localStorage.removeItem('tokenVerified');
          setIsAuthenticated(false);
          setAuthChecked(true);
          return;
        }

        // Verify token with backend
        await authAPI.verifyToken();
        localStorage.setItem('tokenVerified', 'true');
        setIsAuthenticated(true);
      } catch (e) {
        // Invalid token or network issue → treat as logged out
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('userType');
        localStorage.removeItem('tokenVerified');
        setIsAuthenticated(false);
      } finally {
        setAuthChecked(true);
      }
    };

    verifyAndSetAuth();

    const handleStorageChange = () => {
      // Re-run auth check on storage updates
      setAuthChecked(false);
      verifyAndSetAuth();
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  return (
    <>
      {/* Global toaster */}
      <Toaster position="top-center" />

      <Router>
        <Routes>
          {/* Public / auth routes - redirect if already logged in */}
          <Route 
            path="/" 
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            } 
          />
          <Route 
            path="/register" 
            element={
              <PublicRoute>
                <Register />
              </PublicRoute>
            } 
          />

          {/* Student routes - protected and only for students */}
          <Route 
            path="/students" 
            element={
              <ProtectedRoute allowedUserTypes={['student']}>
                <StudentDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/students/jobs" 
            element={
              <ProtectedRoute allowedUserTypes={['student']}>
                <StudentJobs />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/students/applications" 
            element={
              <ProtectedRoute allowedUserTypes={['student']}>
                <StudentApplications />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/students/profile" 
            element={
              <ProtectedRoute allowedUserTypes={['student']}>
                <StudentProfile />
              </ProtectedRoute>
            } 
          />

          {/* Enhanced Employer routes - protected and only for employers */}
          <Route 
            path="/employers" 
            element={
              <ProtectedRoute allowedUserTypes={['employer']}>
                <Navigate to="/employers/dashboard" replace />
              </ProtectedRoute>
            } 
          />
          <Route
            path="/employers/dashboard"
            element={
              <ProtectedRoute allowedUserTypes={["employer"]}>
                <EmployerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employers/applications"
            element={
              <ProtectedRoute allowedUserTypes={["employer"]}>
                <ManageApplications />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employers/profile"
            element={
              <ProtectedRoute allowedUserTypes={["employer"]}>
                <EmployerProfile />
              </ProtectedRoute>
            }
          />
          <Route 
            path="/employers/post-job" 
            element={
              <ProtectedRoute allowedUserTypes={['employer']}>
                <PostJob />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/employers/jobs" 
            element={
              <ProtectedRoute allowedUserTypes={['employer']}>
                <PostedJobs />
              </ProtectedRoute>
            } 
          />

          {/* Employer additional details route (should be accessible without full auth) */}
          <Route 
            path="/employer/additional-details" 
            element={<EmployerAdditionalDetails />} 
          />

          {/* Admin routes - protected and only for admins */}
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute allowedUserTypes={['admin']}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />          {/* /admin  */}
            <Route path="dashboard" element={<AdminDashboard />} />{/* /admin/dashboard */}
            <Route path="users" element={<AdminUsers />} />        {/* /admin/users */}
            <Route path="jobs" element={<AdminJobs />} />          {/* /admin/jobs */}
          </Route>

          {/* Fallback: redirect unknown routes based on auth status */}
          <Route 
            path="*" 
            element={
              authChecked && isAuthenticated ?
                (() => {
                  const userType = localStorage.getItem('userType');
                  if (userType === 'student') return <Navigate to="/students" replace />;
                  if (userType === 'employer') return <Navigate to="/employers/dashboard" replace />;
                  if (userType === 'admin') return <Navigate to="/admin/dashboard" replace />;
                  return <Navigate to="/" replace />;
                })() :
                <Navigate to="/" replace />
            } 
          />
        </Routes>
      </Router>
    </>
  );
}

export default App;