import mongoose from "mongoose";
import { Job } from "../models/job.model.js";
import { Company } from "../models/company.model.js";
import { isDBConnected } from "../config/dbConnection.js";
import { mockStore, populateJobCompany } from "../config/mockStore.js";

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const sanitizePublicApplications = (applications) => {
  if (!Array.isArray(applications)) return [];
  return applications.map((app) => {
    if (app && typeof app === "object" && app._id) {
      return {
        _id: app._id,
        applicant: app.applicant?._id || app.applicant,
      };
    }
    return app;
  });
};

// post by admin
export const postJob = async (req, resp) => {
  try {
    const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
    const description = typeof req.body.description === "string" ? req.body.description.trim() : "";
    const salary = req.body.salary !== undefined && req.body.salary !== null ? String(req.body.salary).trim() : "";
    const requirements = req.body.requirements;
    const location = typeof req.body.location === "string" ? req.body.location.trim() : "";
    const experienceLevel = req.body.experienceLevel;
    const jobType = typeof req.body.jobType === "string" ? req.body.jobType.trim() : "";
    const position = req.body.position;
    const company = typeof req.body.company === "string" ? req.body.company.trim() : "";

    if (
      !title ||
      !description ||
      !salary ||
      !requirements ||
      !location ||
      experienceLevel === "" ||
      experienceLevel === undefined ||
      !jobType ||
      position === "" ||
      position === undefined ||
      !company
    ) {
      return resp.status(400).json({
        message: "All fields are required",
        success: false,
      });
    }

    const reqList = Array.isArray(requirements)
      ? requirements.map((r) => String(r).trim()).filter(Boolean)
      : String(requirements)
          .split(",")
          .map((r) => r.trim())
          .filter(Boolean);

    if (reqList.length === 0) {
      return resp.status(400).json({
        message: "Please provide at least one requirement",
        success: false,
      });
    }

    const userId = req.id;

    if (!isDBConnected()) {
      const job = {
        _id: mockStore.newId(),
        title,
        description,
        salary,
        requirements: reqList,
        location,
        experienceLevel: Number(experienceLevel) || 0,
        jobType,
        position: String(Number(position) || 1),
        company,
        created_by: userId,
        application: [],
        createdAt: mockStore.nowIso(),
        updatedAt: mockStore.nowIso(),
      };
      mockStore.jobs.unshift(job);
      return resp.status(201).json({
        message: "Job created successfully",
        success: true,
        job: populateJobCompany(job),
      });
    }

    if (!isValidObjectId(company)) {
      return resp.status(400).json({
        message: "Please select a valid company",
        success: false,
      });
    }

    const job = new Job({
      title,
      description,
      salary,
      requirements: reqList,
      location,
      experienceLevel: Number(experienceLevel) || 0,
      jobType,
      position: String(Number(position) || 1),
      company,
      created_by: userId,
    });
    await job.save();
    await job.populate({ path: "company" });
    return resp.status(201).json({
      message: "Job created successfully",
      success: true,
      job,
    });
  } catch (error) {
    console.log("error in post job", error);
    return resp.status(500).json({
      message: "Error creating job",
      success: false,
    });
  }
};

// get All jobs (supports ?keyword= search across title, description, location, jobType, requirements, company name)
export const getAllJobs = async (req, resp) => {
  try {
    const keyword = typeof req.query.keyword === "string" ? req.query.keyword.trim() : "";
    const lowerKeyword = keyword.toLowerCase();

    if (!isDBConnected()) {
      const jobs = mockStore.jobs
        .map(populateJobCompany)
        .filter((job) => {
          if (!lowerKeyword) return true;
          const haystack = [
            job.title,
            job.description,
            job.location,
            job.jobType,
            job.company?.name,
            ...(Array.isArray(job.requirements) ? job.requirements : []),
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();
          return haystack.includes(lowerKeyword);
        });
      return resp.status(200).json({
        message: "Jobs fetched successfully",
        success: true,
        jobs,
      });
    }

    let query = {};
    if (keyword) {
      const safePattern = new RegExp(escapeRegex(keyword), "i");
      const matchingCompanies = await Company.find({ name: safePattern }).select("_id");
      const companyIds = matchingCompanies.map((c) => c._id);

      query = {
        $or: [
          { title: safePattern },
          { description: safePattern },
          { location: safePattern },
          { jobType: safePattern },
          { requirements: safePattern },
          ...(companyIds.length > 0 ? [{ company: { $in: companyIds } }] : []),
        ],
      };
    }

    const jobs = await Job.find(query)
      .populate({ path: "company" })
      .sort({ createdAt: -1 });
    return resp.status(200).json({
      message: "Jobs fetched successfully",
      success: true,
      jobs,
    });
  } catch (error) {
    console.log("error in get all jobs", error);
    return resp.status(500).json({
      message: "Error fetching jobs",
      success: false,
    });
  }
};

// get single job
export const getSingleJob = async (req, resp) => {
  try {
    const { id } = req.params;

    if (!isDBConnected()) {
      const job = mockStore.jobs.find((j) => String(j._id) === String(id));
      if (!job) {
        return resp.status(404).json({
          message: "Job not found",
          success: false,
        });
      }
      const apps = mockStore.applications
        .filter((a) => String(a.job) === String(job._id))
        .map((a) => ({ _id: a._id, applicant: a.applicant }));
      return resp.status(200).json({
        message: "Job fetched successfully",
        success: true,
        job: {
          ...populateJobCompany(job),
          application: apps,
        },
      });
    }

    if (!isValidObjectId(id)) {
      return resp.status(404).json({
        message: "Job not found",
        success: false,
      });
    }

    const job = await Job.findById(id)
      .populate({ path: "company" })
      .populate({ path: "application", select: "_id applicant" });
    if (!job) {
      return resp.status(404).json({
        message: "Job not found",
        success: false,
      });
    }
    const jobObj = job.toObject();
    jobObj.application = sanitizePublicApplications(jobObj.application);
    return resp.status(200).json({
      message: "Job fetched successfully",
      success: true,
      job: jobObj,
    });
  } catch (error) {
    console.log("error in get single job", error);
    return resp.status(500).json({
      message: "Error fetching job",
      success: false,
    });
  }
};

// admin jobs
export const adminJobs = async (req, resp) => {
  try {
    const adminId = req.id;

    if (!isDBConnected()) {
      const jobs = mockStore.jobs
        .filter((j) => String(j.created_by) === String(adminId))
        .map(populateJobCompany);
      return resp.status(200).json({
        message: "Jobs fetched successfully",
        success: true,
        jobs,
      });
    }

    const jobs = await Job.find({ created_by: adminId })
      .populate({ path: "company" })
      .sort({ createdAt: -1 });
    return resp.status(200).json({
      message: "Jobs fetched successfully",
      success: true,
      jobs,
    });
  } catch (error) {
    console.log("error in get admin jobs", error);
    return resp.status(500).json({
      message: "Error fetching admin jobs",
      success: false,
    });
  }
};