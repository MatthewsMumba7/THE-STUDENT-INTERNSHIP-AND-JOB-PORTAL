import { useState } from "react";
import EmployerLayout from "../../layouts/EmployerLayout";
import toast from "react-hot-toast";
import { internshipAPI } from "../../services/api";

function PostJob() {
  const [formData, setFormData] = useState({
    title: "",
    company: "",
    description: "",
    requirements: "",
    deadline: "",
    type: "Internship",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await internshipAPI.create(formData);
      toast.success("Job posted successfully!");
      setFormData({
        title: "",
        company: "",
        description: "",
        requirements: "",
        deadline: "",
        type: "Internship",
      });
    } catch (err) {
      console.error("Post job error:", err);
      toast.error("Failed to post job.");
    }
  };

  return (
    <EmployerLayout>
      <h2 className="text-2xl font-bold mb-6">Post a New Internship / Job</h2>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-xl shadow grid gap-4 md:grid-cols-2 border"
      >
        <input
          name="title"
          placeholder="Job Title"
          required
          value={formData.title}
          onChange={handleChange}
          className="border p-3 rounded"
        />
        <input
          name="company"
          placeholder="Company Name"
          required
          value={formData.company}
          onChange={handleChange}
          className="border p-3 rounded"
        />
        <input
          name="deadline"
          type="date"
          required
          value={formData.deadline}
          onChange={handleChange}
          className="border p-3 rounded"
        />
        <select
          name="type"
          value={formData.type}
          onChange={handleChange}
          className="border p-3 rounded"
        >
          <option>Internship</option>
          <option>Full-time</option>
          <option>Part-time</option>
        </select>
        <textarea
          name="description"
          placeholder="Job Description"
          rows={3}
          value={formData.description}
          onChange={handleChange}
          className="border p-3 rounded md:col-span-2"
        />
        <textarea
          name="requirements"
          placeholder="Job Requirements"
          rows={3}
          value={formData.requirements}
          onChange={handleChange}
          className="border p-3 rounded md:col-span-2"
        />

        <button
          type="submit"
          className="bg-green-600 hover:bg-green-700 text-white py-2 rounded md:col-span-2"
        >
          Post Job
        </button>
      </form>
    </EmployerLayout>
  );
}

export default PostJob;
