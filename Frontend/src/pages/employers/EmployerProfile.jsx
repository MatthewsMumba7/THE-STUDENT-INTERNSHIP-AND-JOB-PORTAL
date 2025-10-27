import { useEffect, useState } from "react";
import { employerAPI } from "../../services/api";
import toast from "react-hot-toast";

function EmployerProfile() {
  const [profile, setProfile] = useState({
    company_name: "",
    email: "",
    industry: "",
    website: "",
    description: "",
    contact_person: "",
    phone: "",
    company_size: ""
  });

  const [loading, setLoading] = useState(false);

  const fetchProfile = async () => {
    try {
      const data = await employerAPI.getProfile();
      setProfile(data);
    } catch {
      toast.error("Failed to load profile");
    }
  };

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await employerAPI.updateProfile(profile);
      toast.success("Profile updated successfully!");
    } catch {
      toast.error("Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">Company Profile</h2>

      <form
        onSubmit={handleUpdate}
        className="bg-white p-6 rounded-xl shadow grid gap-4 border max-w-4xl"
      >
        <div className="grid md:grid-cols-2 gap-4">
          <input
            name="company_name"
            value={profile.company_name}
            onChange={handleChange}
            placeholder="Company Name"
            className="border p-3 rounded"
            required
          />
          <input
            name="email"
            value={profile.email}
            onChange={handleChange}
            placeholder="Email"
            type="email"
            className="border p-3 rounded"
            required
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <input
            name="industry"
            value={profile.industry}
            onChange={handleChange}
            placeholder="Industry"
            className="border p-3 rounded"
          />
          <select
            name="company_size"
            value={profile.company_size}
            onChange={handleChange}
            className="border p-3 rounded"
          >
            <option value="">Select company size</option>
            <option value="1-10">1-10 employees</option>
            <option value="11-50">11-50 employees</option>
            <option value="51-200">51-200 employees</option>
            <option value="201-500">201-500 employees</option>
            <option value="501-1000">501-1000 employees</option>
            <option value="1000+">1000+ employees</option>
          </select>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <input
            name="website"
            value={profile.website}
            onChange={handleChange}
            placeholder="Website"
            className="border p-3 rounded"
          />
          <input
            name="phone"
            value={profile.phone}
            onChange={handleChange}
            placeholder="Phone"
            className="border p-3 rounded"
          />
        </div>

        <input
          name="contact_person"
          value={profile.contact_person}
          onChange={handleChange}
          placeholder="Contact Person"
          className="border p-3 rounded"
        />

        <textarea
          name="description"
          value={profile.description}
          onChange={handleChange}
          rows={4}
          placeholder="Company Description"
          className="border p-3 rounded"
        />

        <button 
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 text-white py-3 rounded disabled:bg-gray-400"
        >
          {loading ? "Updating..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}

export default EmployerProfile;