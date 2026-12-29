import useGetAllJobs from "./hooks/useGetAllJobs";
import JobCard from "./JobCard";
import { useSelector } from "react-redux";

const LatestJobs = () => {
  useGetAllJobs();
  const { allJobs } = useSelector((store) => store.job);
  const jobList = Array.isArray(allJobs) ? allJobs : [];

  return (
    <div className="w-full mx-auto flex items-center justify-center flex-col gap-5 px-4 pb-8">
      <h1 className="font-bold text-3xl text-center">
        Latest jobs &amp; <span className="text-blue-600">Openings</span>
      </h1>
      {jobList.length === 0 ? (
        <p className="text-gray-600 py-6">No job openings available right now.</p>
      ) : (
        <div className="grid w-full justify-center items-stretch grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {jobList.slice(0, 6).map((job) => (
            <JobCard key={job._id} job={job} />
          ))}
        </div>
      )}
    </div>
  );
};

export default LatestJobs;
