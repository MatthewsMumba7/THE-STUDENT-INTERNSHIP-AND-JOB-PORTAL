// src/pages/admin/AdminDashboard.jsx
import { useEffect, useState } from "react";
import { adminAPI } from "../../services/api";
import { BarChart3, Briefcase, Users, FileText, Activity } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSummary = async () => {
      try {
        const res = await adminAPI.getSummary();
        setData(res);
      } catch (e) {
        console.error("Dashboard load error:", e);
        toast.error("Failed to load dashboard summary");
      } finally {
        setLoading(false);
      }
    };
    loadSummary();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500 animate-pulse text-lg">
          Loading dashboard...
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center h-64 text-red-500">
        <p>Failed to load data. Try refreshing.</p>
      </div>
    );
  }

  const stats = [
    { label: "Students", value: data.students, icon: Users, color: "bg-green-500" },
    { label: "Employers", value: data.employers, icon: Briefcase, color: "bg-blue-500" },
    { label: "Verified Employers", value: data.verifiedEmployers, icon: Activity, color: "bg-indigo-500" },
    { label: "Applications", value: data.applications, icon: FileText, color: "bg-orange-500" },
  ];

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">System Overview</h1>
        <p className="text-gray-500 mt-1">
          Monitor student, employer, and application statistics in real-time.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="bg-white p-6 rounded-xl shadow hover:shadow-md transition transform hover:-translate-y-1"
          >
            <div className="flex items-center gap-4">
              <div className={`p-4 rounded-xl ${color} text-white`}>
                <Icon size={28} />
              </div>
              <div>
                <p className="text-sm text-gray-500">{label}</p>
                <p className="text-3xl font-semibold">{value ?? 0}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 bg-white p-6 rounded-xl shadow-md">
        <h2 className="text-xl font-semibold text-gray-700 mb-2">
          Active Internships
        </h2>
        <p className="text-gray-600">
          Total Active: <span className="font-bold">{data.activeJobs}</span>
        </p>
      </div>
    </div>
  );
}
