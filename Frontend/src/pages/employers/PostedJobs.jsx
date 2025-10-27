import { useEffect, useState } from "react";
import EmployerLayout from "../../layouts/EmployerLayout";
import { internshipAPI } from "../../services/api";

function PostedJobs() {
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    const fetchJobs = async () => {
      const data = await internshipAPI.getAll();
      const employer = JSON.parse(localStorage.getItem("user"));
      const myJobs = data.filter((job) => job.employer_id === employer?.id);
      setJobs(myJobs);
    };
    fetchJobs();
  }, []);

  return (
    <EmployerLayout>
      <h2 className="text-2xl font-bold mb-6 border-b pb-2 border-gray-300">
        My Posted Jobs
      </h2>

      {jobs.length === 0 ? (
        <p className="text-gray-600">You haven’t posted any jobs yet.</p>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {jobs.map((job) => (
            <div key={job.id} className="bg-white p-5 shadow rounded border">
              <h3 className="text-lg font-bold text-green-700">{job.title}</h3>
              <p className="text-sm text-gray-600">{job.company}</p>
              <p className="text-sm mt-1">
                <span className="font-semibold">Deadline:</span> {job.deadline}
              </p>
              <p className="text-sm mt-2 text-gray-700">{job.description}</p>
            </div>
          ))}
        </div>
      )}
    </EmployerLayout>
  );
}

export default PostedJobs;
