import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";

const JobCard = ({ job }) => {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/job/description/${job._id}`)}
      className="border-2 border-gray-100 shadow-lg p-5 rounded-xl cursor-pointer hover:border-orange-300 transition-colors flex flex-col justify-between"
    >
      <div>
        <h1 className="text-2xl font-semibold text-gray-700">
          {job?.company?.name || "Company"}
        </h1>
        <Badge className="bg-blue-500 text-white rounded-xl hover:bg-blue-600 mt-2">
          {job?.location}
        </Badge>
      </div>
      <div className="flex flex-col gap-2 mt-4">
        <h1 className="text-xl font-semibold text-gray-800">{job?.title}</h1>
        <p className="text-sm text-gray-600 line-clamp-3">{job?.description}</p>
      </div>
      <div className="flex flex-wrap gap-2 items-center mt-6">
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
    </div>
  );
};

export default JobCard;
