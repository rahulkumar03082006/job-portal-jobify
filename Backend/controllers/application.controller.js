import mongoose from "mongoose";
import { Application } from "../models/application.model.js";
import { Job } from "../models/job.model.js";
import { isDBConnected } from "../config/dbConnection.js";
import { mockStore, populateJobCompany } from "../config/mockStore.js";

const VALID_STATUSES = new Set(["pending", "accepted", "rejected"]);
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// apply for job
export const applyForJob = async (req, resp) => {
  try {
    const { jobId } = req.params;
    const userId = req.id;

    if (!isDBConnected()) {
      const alreadyApplied = mockStore.applications.find(
        (a) => String(a.job) === String(jobId) && String(a.applicant) === String(userId)
      );
      if (alreadyApplied) {
        return resp.status(400).json({
          message: "Already applied for this job",
          success: false,
        });
      }
      const job = mockStore.jobs.find((j) => String(j._id) === String(jobId));
      if (!job) {
        return resp.status(404).json({
          message: "Job not found",
          success: false,
        });
      }
      const newApplication = {
        _id: mockStore.newId(),
        job: jobId,
        applicant: userId,
        status: "pending",
        createdAt: mockStore.nowIso(),
        updatedAt: mockStore.nowIso(),
      };
      mockStore.applications.push(newApplication);
      job.application.push(newApplication._id);
      return resp.status(201).json({
        message: "Job applied successfully",
        success: true,
        newApplication,
      });
    }

    if (!isValidObjectId(jobId)) {
      return resp.status(404).json({
        message: "Job not found",
        success: false,
      });
    }

    const alreadyApplied = await Application.findOne({
      job: jobId,
      applicant: userId,
    });
    if (alreadyApplied) {
      return resp.status(400).json({
        message: "Already applied for this job",
        success: false,
      });
    }
    const job = await Job.findById(jobId);
    if (!job) {
      return resp.status(404).json({
        message: "Job not found",
        success: false,
      });
    }
    const newApplication = new Application({ job: jobId, applicant: userId });
    await newApplication.save();
    job.application.push(newApplication._id);
    await job.save();
    return resp.status(201).json({
      message: "Job applied successfully",
      success: true,
      newApplication,
    });
  } catch (error) {
    console.log("error in apply job", error);
    return resp.status(500).json({
      message: "Error applying for job",
      success: false,
    });
  }
};

// get Applied jobs
export const getAppliedJobs = async (req, resp) => {
  try {
    const userId = req.id;

    if (!isDBConnected()) {
      const appliedJobs = mockStore.applications
        .filter((a) => String(a.applicant) === String(userId))
        .map((a) => {
          const job = mockStore.jobs.find((j) => String(j._id) === String(a.job));
          return {
            ...a,
            job: populateJobCompany(job),
          };
        })
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return resp.status(200).json({
        message: "All applied jobs",
        success: true,
        appliedJobs,
      });
    }

    const appliedJobs = await Application.find({ applicant: userId })
      .sort({ createdAt: -1 })
      .populate({
        path: "job",
        populate: {
          path: "company",
        },
      });
    return resp.status(200).json({
      message: "All applied jobs",
      success: true,
      appliedJobs,
    });
  } catch (error) {
    console.log("error in getting applied jobs", error);
    return resp.status(500).json({
      message: "Error fetching applied jobs",
      success: false,
    });
  }
};

// get all applicants for job
export const getApplicants = async (req, resp) => {
  try {
    const { jobId } = req.params;

    if (!isDBConnected()) {
      const job = mockStore.jobs.find((j) => String(j._id) === String(jobId));
      if (!job) {
        return resp.status(404).json({
          message: "Job not found",
          success: false,
        });
      }
      if (String(job.created_by) !== String(req.id)) {
        return resp.status(403).json({
          message: "Not authorized to view applicants for this job",
          success: false,
        });
      }
      const populatedApps = mockStore.applications
        .filter((a) => String(a.job) === String(jobId))
        .map((a) => {
          const applicant = mockStore.users.find((u) => String(u._id) === String(a.applicant));
          if (!applicant) return { ...a, applicant: null };
          const { password: _unused, ...safeApplicant } = applicant;
          return { ...a, applicant: safeApplicant };
        });
      return resp.status(200).json({
        message: "All applicants",
        success: true,
        applicants: { ...job, application: populatedApps },
      });
    }

    if (!isValidObjectId(jobId)) {
      return resp.status(404).json({
        message: "Job not found",
        success: false,
      });
    }

    const jobDoc = await Job.findById(jobId).populate({
      path: "application",
      populate: {
        path: "applicant",
        select: "-password",
      },
    });
    if (!jobDoc) {
      return resp.status(404).json({
        message: "No applicants found",
        success: false,
      });
    }
    if (String(jobDoc.created_by) !== String(req.id)) {
      return resp.status(403).json({
        message: "Not authorized to view applicants for this job",
        success: false,
      });
    }
    return resp.status(200).json({
      message: "All applicants",
      success: true,
      applicants: jobDoc,
    });
  } catch (error) {
    console.log("error in getting applicants jobs", error);
    return resp.status(500).json({
      message: "Error fetching applicants",
      success: false,
    });
  }
};

// change status of application
export const changeStatus = async (req, resp) => {
  try {
    const status = typeof req.body.status === "string" ? req.body.status.trim().toLowerCase() : "";
    const { applicationId } = req.params;

    if (!VALID_STATUSES.has(status)) {
      return resp.status(400).json({
        message: "Invalid status value",
        success: false,
      });
    }

    if (!isDBConnected()) {
      const application = mockStore.applications.find(
        (a) => String(a._id) === String(applicationId)
      );
      if (!application) {
        return resp.status(404).json({
          message: "Application not found",
          success: false,
        });
      }
      const job = mockStore.jobs.find((j) => String(j._id) === String(application.job));
      if (job && String(job.created_by) !== String(req.id)) {
        return resp.status(403).json({
          message: "Not authorized to update this application",
          success: false,
        });
      }
      application.status = status;
      application.updatedAt = mockStore.nowIso();
      return resp.status(200).json({
        message: "Status changed successfully",
        success: true,
        application,
      });
    }

    if (!isValidObjectId(applicationId)) {
      return resp.status(404).json({
        message: "Application not found",
        success: false,
      });
    }

    const application = await Application.findById(applicationId).populate("job");
    if (!application) {
      return resp.status(404).json({
        message: "Application not found",
        success: false,
      });
    }
    if (application.job && String(application.job.created_by) !== String(req.id)) {
      return resp.status(403).json({
        message: "Not authorized to update this application",
        success: false,
      });
    }
    application.status = status;
    await application.save();
    return resp.status(200).json({
      message: "Status changed successfully",
      success: true,
      application,
    });
  } catch (error) {
    console.log("error in change status of application", error);
    return resp.status(500).json({
      message: "Error updating status",
      success: false,
    });
  }
};