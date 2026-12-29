import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const computeDaysAgo = (dateValue) => {
  if (!dateValue) return 0;
  const createdAt = new Date(dateValue);
  if (Number.isNaN(createdAt.getTime())) return 0;
  const timeDifference = Date.now() - createdAt.getTime();
  return Math.max(0, Math.floor(timeDifference / (1000 * 24 * 60 * 60)));
};

const Job = ({ job }) => {
  const navigate = useNavigate();
  const [days] = useState(() => computeDaysAgo(job?.createdAt));
  const companyName = job?.company?.name || "Company";
  const initial = companyName.charAt(0).toUpperCase();

  return (
    <div className="h-full">
      <div className="p-5 shadow-md rounded-xl border-2 border-gray-200 h-full flex flex-col justify-between bg-white">
        <div>
          <p className="text-sm text-gray-500">
            {days === 0 ? "Today" : `${days} days ago`}
          </p>
          <div className="flex gap-3 mt-3 items-center">
            {job?.company?.logo ? (
              <img
                src={job.company.logo}
                alt={companyName}
                className="w-10 h-10 rounded-full object-cover border border-gray-200"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-orange-100 text-orange-600 font-bold flex items-center justify-center shrink-0">
                {initial}
              </div>
            )}
            <div>
              <h1 className="font-bold text-lg text-gray-800">{companyName}</h1>
              <p className="text-gray-600 text-sm">{job?.location}</p>
            </div>
          </div>
          <div className="mt-3">
            <h2 className="text-xl font-bold text-gray-900">{job?.title}</h2>
            <p className="text-sm text-gray-600 mt-1 line-clamp-3">
              {job?.description}
            </p>
          </div>
        </div>
        <div>
          <div className="flex flex-wrap gap-2 items-center mt-5">
            <Badge className="bg-orange-500 hover:bg-orange-700 text-white rounded-xl">
              {job?.position} position
            </Badge>
            <Badge className="bg-purple-500 hover:bg-purple-700 text-white rounded-xl">
              {job?.jobType}
            </Badge>
            <Badge className="bg-pink-500 hover:bg-pink-700 text-white rounded-xl">
              {job?.salary} LPA
            </Badge>
          </div>
          <div className="flex justify-between gap-2 mt-4">
            <Button
              type="button"
              onClick={() => navigate(`/job/description/${job._id}`)}
              className="bg-blue-600 hover:bg-blue-700 rounded-full text-white cursor-pointer flex-1"
            >
              Details
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Job;
