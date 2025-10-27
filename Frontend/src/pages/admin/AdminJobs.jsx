// src/pages/admin/AdminJobs.jsx
import { useEffect, useState } from "react";
import { adminAPI } from "../../services/api";
import toast from "react-hot-toast";

export default function AdminJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadJobs = async () => {
    try {
      const res = await adminAPI.getJobs();
      setJobs(res);
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch jobs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const toggleJobStatus = async (job) => {
    const confirmed = window.confirm(
      `Are you sure you want to ${
        job.is_active ? "deactivate" : "activate"
      } this job?`
    );
    if (!confirmed) return;

    try {
      const newStatus = !job.is_active;
      await adminAPI.toggleJobActive(job.id, newStatus);
      toast.success(`Job ${newStatus ? "activated" : "deactivated"}`);
      setJobs((prev) =>
        prev.map((j) => (j.id === job.id ? { ...j, is_active: newStatus } : j))
      );
    } catch {
      toast.error("Failed to update job status");
    }
  };

  if (loading)
    return (
      <div className="flex items-center justify-center h-64 text-gray-500 animate-pulse">
        Loading jobs...
      </div>
    );

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">Manage Jobs</h1>

      {jobs.length === 0 ? (
        <p className="text-gray-500 text-center">No job postings found.</p>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="bg-white p-5 rounded-xl shadow hover:shadow-lg transition"
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-semibold text-lg">{job.title}</h3>
                  <p className="text-sm text-gray-600">
                    {job.company || "Unknown company"}
                  </p>
                </div>
                <span
                  className={`px-2 py-1 text-xs rounded ${
                    job.is_active
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {job.is_active ? "Active" : "Inactive"}
                </span>
              </div>
              <p className="text-sm text-gray-500 mb-2">
                Location: {job.location || "N/A"}
              </p>
              <p className="text-sm text-gray-500">
                Deadline: {job.deadline || "—"}
              </p>

              <button
                onClick={() => toggleJobStatus(job)}
                className={`mt-4 w-full py-2 rounded text-sm text-white font-medium ${
                  job.is_active
                    ? "bg-red-500 hover:bg-red-600"
                    : "bg-green-500 hover:bg-green-600"
                }`}
              >
                {job.is_active ? "Deactivate" : "Activate"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
