import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useSelector } from "react-redux";

const AdminJobTable = () => {
  const { adminJobs } = useSelector((store) => store.job);
  const jobArray = Array.isArray(adminJobs) ? adminJobs : [];

  return (
    <div className="w-full mx-auto mt-5 px-4">
      <div className="max-w-6xl mx-auto rounded-md border-2 border-gray-200 p-4 overflow-x-auto">
        {jobArray.length === 0 ? (
          <p className="text-gray-600 text-center py-6">
            No jobs posted yet. Click &quot;Create New&quot; to post your first job.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-base font-semibold">Company</TableHead>
                <TableHead className="text-base font-semibold">Title</TableHead>
                <TableHead className="text-base font-semibold">Salary</TableHead>
                <TableHead className="text-base font-semibold">Requirements</TableHead>
                <TableHead className="text-base font-semibold">Location</TableHead>
                <TableHead className="text-base font-semibold">Experience</TableHead>
                <TableHead className="text-base font-semibold">Job Type</TableHead>
                <TableHead className="text-base font-semibold">Positions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {jobArray.map((job) => (
                <TableRow key={job?._id}>
                  <TableCell className="text-base font-medium">
                    {job?.company?.name || "-"}
                  </TableCell>
                  <TableCell className="text-base font-medium">{job?.title}</TableCell>
                  <TableCell className="text-base font-medium">{job?.salary} LPA</TableCell>
                  <TableCell className="text-base font-medium">
                    {Array.isArray(job?.requirements)
                      ? job.requirements.join(", ")
                      : job?.requirements}
                  </TableCell>
                  <TableCell className="text-base font-medium">{job?.location}</TableCell>
                  <TableCell className="text-base font-medium">{job?.experienceLevel} yrs</TableCell>
                  <TableCell className="text-base font-medium">{job?.jobType}</TableCell>
                  <TableCell className="text-base font-medium">{job?.position}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
};

export default AdminJobTable;