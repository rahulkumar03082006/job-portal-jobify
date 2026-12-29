import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { setSingleJob } from "@/redux/jobSlice";
import api from "@/utils/api";

const JobDescription = () => {
  const { id: jobId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((store) => store.auth);
  const { singleJob } = useSelector((store) => store.job);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    const fetchSingleJob = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await api.get(`/api/job/get-single/${jobId}`);
        if (!ignore && response.data.success) {
          dispatch(setSingleJob(response.data.job));
        }
      } catch (err) {
        if (!ignore) {
          console.error("Error fetching job:", err);
          setError(err.response?.data?.message || "Job not found");
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };
    fetchSingleJob();
    return () => {
      ignore = true;
    };
  }, [jobId, dispatch]);

  const isApplied = useMemo(() => {
    if (!singleJob || !user?._id) return false;
    return Array.isArray(singleJob.application)
      ? singleJob.application.some((item) => {
          const applicantId =
            typeof item === "string" ? item : item?.applicant?._id || item?.applicant;
          return String(applicantId) === String(user._id);
        })
      : false;
  }, [singleJob, user]);

  const handleJobApply = async () => {
    if (!user) {
      toast.info("Please login to apply for this job");
      navigate("/login");
      return;
    }
    if (isApplied) return;

    try {
      setApplying(true);
      const response = await api.post(`/api/application/apply/${jobId}`, {});
      if (response.data.success) {
        toast.success(response.data.message);
        const updatedData = {
          ...singleJob,
          application: [...(singleJob?.application || []), { applicant: user._id }],
        };
        dispatch(setSingleJob(updatedData));
      }
    } catch (err) {
      console.log("error in applying job", err);
      toast.error(err.response?.data?.message || "Unable to apply right now");
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return <div className="py-12 text-center text-gray-600">Loading job details...</div>;
  }

  if (error || !singleJob) {
    return (
      <div className="py-12 text-center">
        <p className="text-red-600 mb-4">{error || "Job not found"}</p>
        <Button onClick={() => navigate("/jobs")} className="bg-orange-600 text-white hover:bg-orange-700">
          Back to Jobs
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full mx-auto my-8 px-4 max-w-4xl">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div className="flex flex-col gap-3">
          <h1 className="font-bold text-2xl text-gray-800">{singleJob?.title}</h1>
          {singleJob?.company?.name && (
            <p className="text-gray-600 font-medium">{singleJob.company.name}</p>
          )}
          <div className="flex flex-wrap gap-3 items-center">
            <Badge className="bg-orange-500 hover:bg-orange-700 text-white rounded-xl">
              {singleJob?.position} position
            </Badge>
            <Badge className="bg-purple-500 hover:bg-purple-700 text-white rounded-xl">
              {singleJob?.jobType}
            </Badge>
            <Badge className="bg-pink-500 hover:bg-pink-700 text-white rounded-xl">
              {singleJob?.salary} LPA
            </Badge>
          </div>
        </div>
        <Button
          type="button"
          onClick={handleJobApply}
          disabled={isApplied || applying}
          className={`px-6 rounded-lg text-white ${
            isApplied
              ? "bg-gray-500 cursor-not-allowed"
              : "bg-orange-600 hover:bg-orange-700 cursor-pointer"
          }`}
        >
          {isApplied ? "Applied" : applying ? "Applying..." : "Apply Now"}
        </Button>
      </div>

      <div className="mt-8">
        <h2 className="font-bold text-xl text-gray-800">Job Details</h2>
        <hr className="w-full bg-gray-300 mt-2" />
      </div>

      <div className="mt-6 flex flex-col gap-3 text-gray-800">
        <div className="flex gap-2">
          <h3 className="font-semibold min-w-36">Role:</h3>
          <p>{singleJob?.title}</p>
        </div>
        <div className="flex gap-2">
          <h3 className="font-semibold min-w-36">Location:</h3>
          <p>{singleJob?.location}</p>
        </div>
        <div className="flex gap-2">
          <h3 className="font-semibold min-w-36">Description:</h3>
          <p>{singleJob?.description}</p>
        </div>
        {Array.isArray(singleJob?.requirements) && singleJob.requirements.length > 0 && (
          <div className="flex gap-2 items-start">
            <h3 className="font-semibold min-w-36">Requirements:</h3>
            <div className="flex flex-wrap gap-2">
              {singleJob.requirements.map((req, i) => (
                <Badge key={i} className="bg-gray-200 text-gray-800 rounded-full">
                  {req}
                </Badge>
              ))}
            </div>
          </div>
        )}
        <div className="flex gap-2">
          <h3 className="font-semibold min-w-36">Experience:</h3>
          <p>{singleJob?.experienceLevel} years</p>
        </div>
        <div className="flex gap-2">
          <h3 className="font-semibold min-w-36">Salary:</h3>
          <p>{singleJob?.salary} LPA</p>
        </div>
        <div className="flex gap-2">
          <h3 className="font-semibold min-w-36">Total Applicants:</h3>
          <p>{singleJob?.application?.length || 0}</p>
        </div>
        <div className="flex gap-2">
          <h3 className="font-semibold min-w-36">Posted Date:</h3>
          <p>{singleJob?.createdAt ? String(singleJob.createdAt).split("T")[0] : "N/A"}</p>
        </div>
      </div>
    </div>
  );
};

export default JobDescription;
