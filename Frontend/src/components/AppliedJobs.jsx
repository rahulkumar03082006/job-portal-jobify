import { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import api from "@/utils/api";

const statusClass = (status) => {
  const s = String(status || "").toLowerCase();
  if (s === "accepted") return "bg-green-600 text-white";
  if (s === "rejected") return "bg-red-600 text-white";
  return "bg-gray-600 text-white";
};

const AppliedJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    const fetchAppliedJobs = async () => {
      try {
        setLoading(true);
        const res = await api.get("/api/application/get");
        if (!ignore && res.data.success) {
          setJobs(Array.isArray(res.data.appliedJobs) ? res.data.appliedJobs : []);
        }
      } catch (error) {
        console.log("Error fetching applied jobs:", error);
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    fetchAppliedJobs();
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="w-full mx-auto mt-6 px-4">
      <div className="max-w-4xl mx-auto rounded-md border-2 border-gray-200 p-4">
        <h1 className="text-2xl font-bold text-gray-800 mb-3">Applied Jobs</h1>
        {loading ? (
          <p className="text-gray-600 py-4">Loading applied jobs...</p>
        ) : jobs.length === 0 ? (
          <p className="text-gray-600 py-4">You have not applied to any jobs yet.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-base font-semibold">Date</TableHead>
                <TableHead className="text-base font-semibold">Job Role</TableHead>
                <TableHead className="text-base font-semibold">Company</TableHead>
                <TableHead className="text-base font-semibold">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {jobs.map((job) => (
                <TableRow key={job._id}>
                  <TableCell className="text-base font-medium">
                    {job.createdAt
                      ? new Date(job.createdAt).toLocaleDateString("en-GB")
                      : "N/A"}
                  </TableCell>
                  <TableCell className="text-base font-medium">
                    {job.job?.title || "N/A"}
                  </TableCell>
                  <TableCell className="text-base font-medium">
                    {job.job?.company?.name || "N/A"}
                  </TableCell>
                  <TableCell className="text-base font-medium">
                    <Badge className={`rounded-full capitalize ${statusClass(job.status)}`}>
                      {job.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
};

export default AppliedJobs;
