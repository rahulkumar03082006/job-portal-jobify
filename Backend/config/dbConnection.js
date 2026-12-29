import mongoose from "mongoose";

mongoose.set("bufferCommands", false);

let connected = false;

mongoose.connection.on("disconnected", () => {
  connected = false;
});

mongoose.connection.on("error", (err) => {
  connected = false;
  console.warn("MongoDB connection error:", err.message);
});

export const isDBConnected = () => connected && mongoose.connection.readyState === 1;

export const connectDB = async () => {
  if (!process.env.MONGO_URL) {
    console.warn("[Server] MONGO_URL not set — running with in-memory mock store");
    connected = false;
    return false;
  }
  try {
    await mongoose.connect(process.env.MONGO_URL, {
      serverSelectionTimeoutMS: 5000,
    });
    connected = true;
    console.log("DB Connected");
    return true;
  } catch (error) {
    connected = false;
    console.warn("MongoDB not connected — using in-memory mock store:", error.message);
    return false;
  }
};