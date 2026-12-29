import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Search } from "lucide-react";
import Job from "./Job";
import useGetAllJobs from "./hooks/useGetAllJobs";

const Explore = () => {
  useGetAllJobs();
  const { allJobs } = useSelector((store) => store.job);
  const [query, setQuery] = useState("");

  const filteredJobs = useMemo(() => {
    const list = Array.isArray(allJobs) ? allJobs : [];
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return list;
    return list.filter((job) =>
      [
        job.title,
        job.description,
        job.location,
        job.jobType,
        job.company?.name,
        ...(Array.isArray(job.requirements) ? job.requirements : []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(trimmed)
    );
  }, [allJobs, query]);

  return (
    <div className="py-8 px-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 my-4">
        <h1 className="text-2xl font-bold">
          Explore Jobs ({filteredJobs.length})
        </h1>
        <div className="relative w-full sm:max-w-sm">
          <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter jobs..."
            className="w-full border border-gray-300 rounded-full pl-9 pr-4 py-2 outline-none focus:border-orange-500"
          />
        </div>
      </div>
      {filteredJobs.length === 0 ? (
        <p className="text-gray-600 py-8 text-center">No jobs available right now.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredJobs.map((job) => (
            <Job key={job._id} job={job} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Explore;
