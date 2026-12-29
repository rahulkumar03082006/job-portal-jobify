import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import useGetAllCompanies from "../hooks/useGetAllCompanies";
import api from "@/utils/api";

const CreateJobs = () => {
  useGetAllCompanies();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { companies } = useSelector((state) => state.company);
  const companyList = Array.isArray(companies) ? companies : [];

  const [inputs, setInputs] = useState({
    title: "",
    description: "",
    salary: "",
    requirements: "",
    location: "",
    experienceLevel: "",
    jobType: "",
    position: "",
    company: "",
  });

  const onChangeHandler = (e) => {
    setInputs((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCompanyChange = (value) => {
    const selectedCompany = companyList.find(
      (company) => company?._id === value || company?.name?.toLowerCase() === String(value).toLowerCase()
    );
    setInputs((prev) => ({ ...prev, company: selectedCompany?._id || "" }));
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    if (!inputs.company) {
      toast.error("Please select a company");
      return;
    }

    try {
      setLoading(true);
      const response = await api.post("/api/job/post", { ...inputs });
      if (response.data.success) {
        toast.success(response.data.message);
        navigate("/admin/jobs");
      } else {
        toast.error(response.data.message || "Error creating job");
      }
    } catch (error) {
      console.log("Backend Error:", error.response?.data);
      toast.error(error.response?.data?.message || "Error in creating job");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-8 px-4">
      <div className="flex justify-center items-center mx-auto">
        <form
          onSubmit={submitHandler}
          className="w-full max-w-lg p-8 mx-auto shadow-md flex flex-col gap-3 border rounded-xl border-gray-200 bg-white"
        >
          <h1 className="text-2xl font-bold text-center mb-2">Create New Job</h1>
          <div className="grid w-full items-center gap-1.5">
            <Label htmlFor="job-title">Title</Label>
            <Input id="job-title" type="text" name="title" value={inputs.title} onChange={onChangeHandler} placeholder="Enter job title" required />
          </div>
          <div className="grid w-full items-center gap-1.5">
            <Label htmlFor="job-description">Description</Label>
            <Input id="job-description" type="text" name="description" value={inputs.description} onChange={onChangeHandler} placeholder="Enter job description" required />
          </div>
          <div className="grid w-full items-center gap-1.5">
            <Label htmlFor="job-salary">Salary (LPA)</Label>
            <Input id="job-salary" type="number" name="salary" value={inputs.salary} onChange={onChangeHandler} placeholder="e.g. 12" required />
          </div>
          <div className="grid w-full items-center gap-1.5">
            <Label htmlFor="job-requirements">Requirements (comma separated)</Label>
            <Input id="job-requirements" type="text" name="requirements" value={inputs.requirements} onChange={onChangeHandler} placeholder="React, Node.js, MongoDB" required />
          </div>
          <div className="grid w-full items-center gap-1.5">
            <Label htmlFor="job-location">Location</Label>
            <Input id="job-location" type="text" name="location" value={inputs.location} onChange={onChangeHandler} placeholder="e.g. Bengaluru" required />
          </div>
          <div className="grid w-full items-center gap-1.5">
            <Label htmlFor="job-experience">Experience Level (years)</Label>
            <Input id="job-experience" type="number" name="experienceLevel" value={inputs.experienceLevel} onChange={onChangeHandler} placeholder="e.g. 2" required />
          </div>
          <div className="grid w-full items-center gap-1.5">
            <Label htmlFor="job-type">Job Type</Label>
            <Input id="job-type" type="text" name="jobType" value={inputs.jobType} onChange={onChangeHandler} placeholder="Full Time / Remote / Hybrid" required />
          </div>
          <div className="grid w-full items-center gap-1.5">
            <Label htmlFor="job-position">Positions</Label>
            <Input id="job-position" type="number" name="position" value={inputs.position} onChange={onChangeHandler} placeholder="e.g. 3" required />
          </div>
          {companyList.length > 0 && (
            <div className="grid w-full items-center gap-1.5 mt-2">
              <Label>Company</Label>
              <Select onValueChange={handleCompanyChange}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a company" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Company</SelectLabel>
                    {companyList.map((company) => (
                      <SelectItem key={company._id} value={company._id}>
                        {company.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          )}
          <Button
            disabled={loading || companyList.length === 0}
            type="submit"
            className="mt-4 bg-black text-white w-full hover:bg-orange-600 cursor-pointer"
          >
            {loading ? "Creating..." : "Create Job"}
          </Button>
          {companyList.length === 0 && (
            <p className="text-center text-red-600 text-sm mt-2">
              No companies found. Please create a company first to post a job.
            </p>
          )}
        </form>
      </div>
    </div>
  );
};

export default CreateJobs;
