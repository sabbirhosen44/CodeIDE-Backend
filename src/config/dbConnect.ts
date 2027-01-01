import mongoose from "mongoose";
import "colors";
// import dns from "dns";

// dns.setServers(["8.8.8.8", "8.8.4.4"]);

let connectionPromise: Promise<typeof mongoose> | null = null;

export const connectDB = async (): Promise<void> => {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  try {
    const mongoURI = process.env.MONGO_URI;
    if (!mongoURI) {
      throw new Error("MONGO_URI not found in environment variables");
    }

    if (!connectionPromise) {
      connectionPromise = mongoose.connect(mongoURI);
    }

    const conn = await connectionPromise;
    console.log(`MongoDB Connected: ${conn.connection.host}`.cyan.underline);
  } catch (error) {
    connectionPromise = null;
    console.log(error);
    console.log(`Error: ${(error as Error).message}`.red.bold);
    throw error;
  }
};
