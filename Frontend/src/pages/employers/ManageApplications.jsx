import { useEffect, useState } from "react";
import EmployerLayout from "../../layouts/EmployerLayout";
import { applicationAPI, internshipAPI } from "../../services/api";
import toast from "react-hot-toast";

function ManageApplications() {
  const [applications, setApplications] = useState([]);
  const [filteredApplications, setFilteredApplications] = useState([]);
  const [selectedJob, setSelectedJob] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [apps, jobsData] = await Promise.all([
        applicationAPI.getEmployerApplications(),
        internshipAPI.getAll(),
      ]);

      const employer = JSON.parse(localStorage.getItem("user"));
      const employerJobs = jobsData.filter((j) => j.employer_id === employer?.id);
      
      setApplications(apps);
      setFilteredApplications(apps);
      setJobs(employerJobs);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load applications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    let filtered = applications;

    if (selectedJob !== "all") {
      filtered = filtered.filter(app => app.internship_id === parseInt(selectedJob));
    }

    if (selectedStatus !== "all") {
      filtered = filtered.filter(app => app.status === selectedStatus);
    }

    setFilteredApplications(filtered);
  }, [selectedJob, selectedStatus, applications]);

  const updateStatus = async (id, status) => {
    try {
      await applicationAPI.updateStatus(id, status);
      toast.success(`Application ${status.toLowerCase()} successfully`);
      
      // Update local state
      setApplications(prev => prev.map(app => 
        app.id === id ? { ...app, status } : app
      ));
    } catch {
      toast.error("Failed to update application status");
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Accepted': return 'text-green-800 bg-green-100';
      case 'Rejected': return 'text-red-800 bg-red-100';
      case 'Pending': return 'text-yellow-800 bg-yellow-100';
      default: return 'text-gray-800 bg-gray-100';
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
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Manage Applications</h1>
        <p className="text-gray-600 mt-2">Review and manage internship applications</p>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-lg shadow border mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Job
            </label>
            <select
              value={selectedJob}
              onChange={(e) => setSelectedJob(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="all">All Jobs</option>
              {jobs.map(job => (
                <option key={job.id} value={job.id}>
                  {job.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Status
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="all">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Accepted">Accepted</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={() => {
                setSelectedJob("all");
                setSelectedStatus("all");
              }}
              className="w-full bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Applications List */}
      <div className="bg-white rounded-lg shadow border">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            Applications ({filteredApplications.length})
          </h3>
        </div>

        {filteredApplications.length === 0 ? (
          <div className="p-8 text-center">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="mt-2 text-gray-500">No applications found matching your criteria</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredApplications.map((app) => (
              <div key={app.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900">
                          {app.student_name}
                        </h4>
                        <p className="text-sm text-gray-600 mt-1">
                          Applied for: <span className="font-medium">{app.internship_title}</span>
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          Applied on {new Date(app.applied_at).toLocaleDateString()}
                        </p>
                        {app.cover_letter && (
                          <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                            {app.cover_letter}
                          </p>
                        )}
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(app.status)}`}>
                        {app.status}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex gap-3">
                  {app.status === "Pending" && (
                    <>
                      <button
                        onClick={() => updateStatus(app.id, "Accepted")}
                        className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors text-sm"
                      >
                        Accept Application
                      </button>
                      <button
                        onClick={() => updateStatus(app.id, "Rejected")}
                        className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors text-sm"
                      >
                        Reject Application
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => {
                      // View application details - you can implement a modal or separate page
                      toast.success("Viewing application details");
                    }}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors text-sm"
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </EmployerLayout>
  );
}

export default ManageApplications;