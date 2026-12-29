import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Search, X } from "lucide-react";
import FilterJob from "./FilterJob";
import Job from "./Job";
import { Button } from "@/components/ui/button";
import { setAllJobs, setSearchedQuery } from "@/redux/jobSlice";
import api from "@/utils/api";

const matchesSalaryRange = (salaryValue, range) => {
  if (!range) return true;
  const salaryNum = Number.parseFloat(String(salaryValue || "").replace(/[^\d.]/g, ""));
  if (Number.isNaN(salaryNum)) return true;
  if (range === "0-10 LPA") return salaryNum >= 0 && salaryNum <= 10;
  if (range === "10-15 LPA") return salaryNum > 10 && salaryNum <= 15;
  if (range === "15-20 LPA") return salaryNum > 15 && salaryNum <= 20;
  if (range === "20+ LPA") return salaryNum > 20;
  return true;
};

const Jobs = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const dispatch = useDispatch();
  const { searchedQuery } = useSelector((store) => store.job);

  const activeKeyword = searchParams.get("keyword") ?? "";
  const [searchInput, setSearchInput] = useState(activeKeyword || searchedQuery || "");
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    location: "",
    industry: "",
    salary: "",
  });

  useEffect(() => {
    let ignore = false;
    const fetchJobs = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await api.get("/api/job/get", {
          params: activeKeyword ? { keyword: activeKeyword } : undefined,
        });
        if (!ignore && res.data.success) {
          setJobs(Array.isArray(res.data.jobs) ? res.data.jobs : []);
          if (!activeKeyword) {
            dispatch(setAllJobs(Array.isArray(res.data.jobs) ? res.data.jobs : []));
          }
        }
      } catch (err) {
        if (!ignore) {
          console.log("Error fetching jobs:", err);
          setError(err.response?.data?.message || "Unable to load jobs right now. Please try again.");
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    fetchJobs();
    return () => {
      ignore = true;
    };
  }, [activeKeyword, dispatch]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    dispatch(setSearchedQuery(trimmed));
    if (trimmed) {
      setSearchParams({ keyword: trimmed });
    } else {
      setSearchParams({});
    }
  };

  const handleResetAll = () => {
    setSearchInput("");
    setFilters({ location: "", industry: "", salary: "" });
    dispatch(setSearchedQuery(""));
    setSearchParams({});
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: prev[key] === value ? "" : value,
    }));
  };

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const locationMatch =
        !filters.location ||
        String(job.location || "").toLowerCase().includes(filters.location.toLowerCase());

      const industryQuery = filters.industry.toLowerCase();
      const industryMatch =
        !industryQuery ||
        [job.title, job.description, ...(Array.isArray(job.requirements) ? job.requirements : [])]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(industryQuery);

      const salaryMatch = matchesSalaryRange(job.salary, filters.salary);
      return locationMatch && industryMatch && salaryMatch;
    });
  }, [jobs, filters]);

  return (
    <div className="w-full mx-auto px-4 pb-12">
      <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-800">
          Jobs ({filteredJobs.length})
        </h1>
        <form
          onSubmit={handleSearchSubmit}
          className="flex items-center w-full sm:max-w-md"
        >
          <div className="relative flex-1">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search jobs by title, skill, company, or location"
              className="w-full border-2 border-gray-300 rounded-l-full px-4 py-2 pr-8 outline-none focus:border-orange-500"
            />
            {searchInput && (
              <button
                type="button"
                onClick={handleResetAll}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <Button
            type="submit"
            className="rounded-r-full bg-orange-600 hover:bg-orange-700 text-white px-5 py-[22px] flex items-center gap-2 cursor-pointer"
          >
            <Search className="w-4 h-4" />
            Search
          </Button>
        </form>
      </div>

      <div className="flex flex-col md:flex-row gap-6 mt-6">
        <div className="w-full md:w-64 shrink-0">
          <FilterJob
            filters={filters}
            onFilterChange={handleFilterChange}
            onReset={() => setFilters({ location: "", industry: "", salary: "" })}
          />
        </div>
        <div className="flex-1">
          {loading ? (
            <div className="py-12 text-center text-gray-600">Loading jobs...</div>
          ) : error ? (
            <div className="py-12 text-center">
              <p className="text-red-600 mb-3">{error}</p>
              <Button
                type="button"
                onClick={handleResetAll}
                className="bg-orange-600 text-white hover:bg-orange-700"
              >
                Retry
              </Button>
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-gray-300 rounded-xl">
              <p className="text-gray-600 text-lg mb-3">
                No jobs found matching your search.
              </p>
              <Button
                type="button"
                onClick={handleResetAll}
                className="bg-orange-600 text-white hover:bg-orange-700 cursor-pointer"
              >
                Reset Search &amp; Filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredJobs.map((job) => (
                <Job key={job._id} job={job} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Jobs;