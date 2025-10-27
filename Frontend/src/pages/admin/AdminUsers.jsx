import { useEffect, useState } from "react";
import { adminAPI } from "../../services/api";
import toast from "react-hot-toast";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);

  const loadUsers = async () => {
    try {
      const res = await adminAPI.getUsers();
      setUsers(res);
    } catch (err) {
      console.error("Load users error:", err);
      toast.error("Failed to fetch users");
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleToggleActive = async (user) => {
    try {
      const updated = !user.active;
      await adminAPI.toggleUserActive(user.role, user.id, updated);
      toast.success(`${user.role} ${updated ? "activated" : "deactivated"}`);
      setUsers(users.map((u) => (u.id === user.id ? { ...u, active: updated } : u)));
    } catch {
      toast.error("Failed to update user status");
    }
  };

  const handleToggleVerification = async (user) => {
    try {
      const newStatus = !user.verified;
      await adminAPI.toggleEmployerVerification(user.id, newStatus);
      toast.success(`Employer ${newStatus ? "verified" : "unverified"}`);
      setUsers(users.map((u) => (u.id === user.id ? { ...u, verified: newStatus } : u)));
    } catch {
      toast.error("Failed to update verification");
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Manage Users</h1>
      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-100 text-gray-700">
            <tr>
              <th className="p-3 border">#</th>
              <th className="p-3 border">Name</th>
              <th className="p-3 border">Email</th>
              <th className="p-3 border">Role</th>
              <th className="p-3 border">Status</th>
              <th className="p-3 border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u, i) => (
              <tr key={u.id} className="border-b hover:bg-gray-50">
                <td className="p-3 border">{i + 1}</td>
                <td className="p-3 border">{u.fullName}</td>
                <td className="p-3 border">{u.email}</td>
                <td className="p-3 border capitalize">{u.role}</td>
                <td className="p-3 border">
                  {u.active ? (
                    <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs">Active</span>
                  ) : (
                    <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs">Inactive</span>
                  )}
                  {u.role === "employer" && (
                    <span
                      className={`ml-2 px-2 py-1 rounded text-xs ${
                        u.verified
                          ? "bg-blue-100 text-blue-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {u.verified ? "Verified" : "Unverified"}
                    </span>
                  )}
                </td>
                <td className="p-3 border flex gap-2">
                  <button
                    onClick={() => handleToggleActive(u)}
                    className={`px-3 py-1 text-sm rounded text-white ${
                      u.active
                        ? "bg-red-500 hover:bg-red-600"
                        : "bg-green-500 hover:bg-green-600"
                    }`}
                  >
                    {u.active ? "Deactivate" : "Activate"}
                  </button>

                  {u.role === "employer" && (
                    <button
                      onClick={() => handleToggleVerification(u)}
                      className={`px-3 py-1 text-sm rounded text-white ${
                        u.verified
                          ? "bg-gray-500 hover:bg-gray-600"
                          : "bg-blue-500 hover:bg-blue-600"
                      }`}
                    >
                      {u.verified ? "Unverify" : "Verify"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
