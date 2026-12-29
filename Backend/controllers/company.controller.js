import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";
import { Company } from "../models/company.model.js";
import { isDBConnected } from "../config/dbConnection.js";
import { mockStore } from "../config/mockStore.js";
import getDataUri from "../utils/datauri.js";
import { isCloudinaryConfigured } from "../config/runtimeConfig.js";

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const uploadLogoSafely = async (file) => {
  if (!file) return "";
  const fileUri = getDataUri(file);
  if (isCloudinaryConfigured()) {
    try {
      const response = await cloudinary.uploader.upload(fileUri.content);
      return response.secure_url;
    } catch (err) {
      console.warn("Company logo upload failed, using data URI fallback:", err.message);
      return fileUri?.content || "";
    }
  }
  return fileUri?.content || "";
};

// register company
export const registerCompany = async (req, resp) => {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const userId = req.id;

    if (!name) {
      return resp.status(400).json({
        message: "Company name is required",
        success: false,
        succcess: false,
      });
    }

    if (!isDBConnected()) {
      const existing = mockStore.companies.find(
        (c) => c.name.toLowerCase() === name.toLowerCase()
      );
      if (existing) {
        return resp.status(400).json({
          message: "Company already exists with this name",
          success: false,
          succcess: false,
        });
      }
      const company = {
        _id: mockStore.newId(),
        name,
        description: "",
        website: "",
        logo: "",
        location: "",
        userId,
        createdAt: mockStore.nowIso(),
        updatedAt: mockStore.nowIso(),
      };
      mockStore.companies.push(company);
      return resp.status(201).json({
        message: "Company created successfully",
        success: true,
        succcess: true,
        company,
      });
    }

    const existingCompany = await Company.findOne({
      name: { $regex: `^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
    });
    if (existingCompany) {
      return resp.status(400).json({
        message: "Company already exists with this name",
        success: false,
        succcess: false,
      });
    }
    const company = new Company({ name, userId });
    await company.save();
    return resp.status(201).json({
      message: "Company created successfully",
      success: true,
      succcess: true,
      company,
    });
  } catch (error) {
    console.log("error in creating company", error);
    return resp.status(500).json({
      message: error?.code === 11000 ? "Company already exists with this name" : "Error creating company",
      success: false,
      succcess: false,
    });
  }
};

// loggedin user companies
export const userCompanies = async (req, resp) => {
  try {
    const userId = req.id;
    if (!userId) {
      return resp.status(401).json({
        message: "Unauthorized",
        success: false,
      });
    }

    if (!isDBConnected()) {
      const companies = mockStore.companies.filter(
        (c) => String(c.userId) === String(userId)
      );
      return resp.status(200).json({
        message: "Companies fetched successfully",
        success: true,
        companies,
      });
    }

    const companies = await Company.find({ userId }).sort({ createdAt: -1 });
    return resp.status(200).json({
      message: "Companies fetched successfully",
      success: true,
      companies,
    });
  } catch (error) {
    console.log("error in fetching user companies", error);
    return resp.status(500).json({
      message: "Error fetching companies",
      success: false,
    });
  }
};

// single company
export const singleCompany = async (req, resp) => {
  try {
    const { id } = req.params;

    if (!isDBConnected()) {
      const company = mockStore.companies.find((c) => String(c._id) === String(id));
      if (!company) {
        return resp.status(404).json({
          message: "Company not found",
          success: false,
          succcess: false,
        });
      }
      return resp.status(200).json({
        message: "Company fetched successfully",
        success: true,
        company,
      });
    }

    if (!isValidObjectId(id)) {
      return resp.status(404).json({
        message: "Company not found",
        success: false,
        succcess: false,
      });
    }

    const company = await Company.findById(id);
    if (!company) {
      return resp.status(404).json({
        message: "Company not found",
        success: false,
        succcess: false,
      });
    }
    return resp.status(200).json({
      message: "Company fetched successfully",
      success: true,
      company,
    });
  } catch (error) {
    console.log("error in single company", error);
    return resp.status(500).json({
      message: "Error fetching company",
      success: false,
    });
  }
};

// update company
export const updateCompany = async (req, resp) => {
  try {
    const { id } = req.params;
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const description = typeof req.body.description === "string" ? req.body.description.trim() : "";
    const website = typeof req.body.website === "string" ? req.body.website.trim() : "";
    const location = typeof req.body.location === "string" ? req.body.location.trim() : "";
    const logoUrl = await uploadLogoSafely(req.file);

    if (!isDBConnected()) {
      const company = mockStore.companies.find((c) => String(c._id) === String(id));
      if (!company) {
        return resp.status(404).json({
          message: "Company not found",
          success: false,
        });
      }
      if (String(company.userId) !== String(req.id)) {
        return resp.status(403).json({
          message: "Not authorized to update this company",
          success: false,
        });
      }
      if (name) company.name = name;
      if (description) company.description = description;
      if (website) company.website = website;
      if (location) company.location = location;
      if (logoUrl) company.logo = logoUrl;
      company.updatedAt = mockStore.nowIso();
      return resp.status(200).json({
        message: "Company updated successfully",
        success: true,
        company,
      });
    }

    if (!isValidObjectId(id)) {
      return resp.status(404).json({
        message: "Company not found",
        success: false,
      });
    }

    const existing = await Company.findById(id);
    if (!existing) {
      return resp.status(404).json({
        message: "Company not found",
        success: false,
      });
    }
    if (String(existing.userId) !== String(req.id)) {
      return resp.status(403).json({
        message: "Not authorized to update this company",
        success: false,
      });
    }

    const updateData = {};
    if (name) updateData.name = name;
    if (description) updateData.description = description;
    if (website) updateData.website = website;
    if (location) updateData.location = location;
    if (logoUrl) updateData.logo = logoUrl;

    const company = await Company.findByIdAndUpdate(id, updateData, { new: true });
    return resp.status(200).json({
      message: "Company updated successfully",
      success: true,
      company,
    });
  } catch (error) {
    console.log("error in updating company", error);
    return resp.status(500).json({
      message: "Error updating company",
      success: false,
    });
  }
};