import crypto from "node:crypto";

const ephemeralJwtSecret = crypto.randomBytes(32).toString("hex");

export const getJwtSecret = () => process.env.JWT_SECRET || ephemeralJwtSecret;

export const isCloudinaryConfigured = () =>
  Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
