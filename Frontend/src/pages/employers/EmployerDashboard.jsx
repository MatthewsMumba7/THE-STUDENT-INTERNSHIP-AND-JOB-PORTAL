import { useEffect, useState } from "react";
import { internshipAPI, applicationAPI } from "../../services/api";
import EmployerLayout from "../../layouts/EmployerLayout";

function EmployerDashboard() {
  const [stats, setStats] = useState({
    totalJobs: 0,
    totalApplications: 0,
    pendingApplications: 0,
    activeJobs: 0
  });
  const [recentApplications, setRecentApplications] = useState([]);
  const [recentJobs, setRecentJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const employer = JSON.parse(localStorage.getItem("user"));
        
        // Fetch data with individual error handling
        let jobs = [];
        let applications = [];
        
        try {
          jobs = await internshipAPI.getAll();
        } catch (err) {
          console.error("Failed to fetch jobs:", err);
          jobs = [];
        }
        
        try {
          applications = await applicationAPI.getAll();
        } catch (err) {
          console.error("Failed to fetch applications:", err);
          applications = [];
        }

        
        const employerJobs = jobs.filter(j => j.employer_id === employer?.id);
        const employerApplications = applications.filter(a => 
          employerJobs.some(j => j.id === a.internship_id)
        );

        // Calculate stats
        const newStats = {
          totalJobs: employerJobs.length,
          totalApplications: employerApplications.length,
          pendingApplications: employerApplications.filter(a => a.status === "Pending").length,
          activeJobs: employerJobs.filter(j => new Date(j.deadline) > new Date()).length
        };
        setStats(newStats);

        
        const recentApps = employerApplications
          .sort((a, b) => b.id - a.id) // Sort by ID descending
          .slice(0, 5);
        setRecentApplications(recentApps);

        // Get recent jobs (last 3)
        const recentJobList = employerJobs
          .sort((a, b) => b.id - a.id) // Sort by ID descending
          .slice(0, 3);
        setRecentJobs(recentJobList);

      } catch (err) {
        console.error("Dashboard load failed:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Accepted': return 'text-green-600 bg-green-100';
      case 'Rejected': return 'text-red-600 bg-red-100';
      case 'Pending': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (loading) {
    return (
      <EmployerLayout>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
        </div>
      </EmployerLayout>
    );
  }

  return (
    <EmployerLayout>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Employer Dashboard</h1>
        <p className="text-gray-600 mt-2">Manage your internships and track applications</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow border p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100 text-blue-600 mr-4">
              📊
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Total Jobs</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalJobs}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow border p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-green-100 text-green-600 mr-4">
              📨
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Applications</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalApplications}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow border p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-yellow-100 text-yellow-600 mr-4">
              ⏳
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Pending Reviews</p>
              <p className="text-2xl font-bold text-gray-900">{stats.pendingApplications}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow border p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-purple-100 text-purple-600 mr-4">
              ✅
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Active Jobs</p>
              <p className="text-2xl font-bold text-gray-900">{stats.activeJobs}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Applications */}
        <div className="bg-white rounded-lg shadow border">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Recent Applications</h3>
          </div>
          <div className="p-6">
            {recentApplications.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No applications yet</p>
            ) : (
              <div className="space-y-4">
                {recentApplications.map((app) => (
                  <div key={app.id} className="flex items-center justify-between py-3 border-b border-gray-100">
                    <div>
                      <p className="font-medium text-gray-900">{app.student_name}</p>
                      <p className="text-sm text-gray-600">{app.internship_title}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(app.status)}`}>
                      {app.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Jobs */}
        <div className="bg-white rounded-lg shadow border">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Recent Jobs</h3>
          </div>
          <div className="p-6">
            {recentJobs.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No jobs posted yet</p>
            ) : (
              <div className="space-y-4">
                {recentJobs.map((job) => (
                  <div key={job.id} className="py-3 border-b border-gray-100">
                    <p className="font-medium text-gray-900">{job.title}</p>
                    <p className="text-sm text-gray-600 mt-1">{job.company}</p>
                    <div className="flex justify-between items-center mt-2">
                      <span className={`text-xs px-2 py-1 rounded ${
                        new Date(job.deadline) > new Date() 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        Deadline: {new Date(job.deadline).toLocaleDateString()}
                      </span>
                      <span className="text-xs text-gray-500">{job.type}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </EmployerLayout>
  );
}

export default EmployerDashboard;