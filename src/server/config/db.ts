import mongoose, { type Mongoose } from "mongoose";
import Enquiry from "@/server/models/Enquiry";
import User from "@/server/models/User";
import UtmCampaign from "@/server/models/UtmCampaign";

interface MongooseCache {
  conn: Mongoose | null;
  promise: Promise<Mongoose> | null;
}

declare global {
  var __nexusMongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = globalThis.__nexusMongooseCache ?? {
  conn: null,
  promise: null,
};

if (!globalThis.__nexusMongooseCache) {
  globalThis.__nexusMongooseCache = cached;
}

/**
 * Connects to MongoDB using a process-wide cached connection so Next.js hot reloads
 * and serverless invocations reuse the existing pool instead of leaking sockets.
 */
export default async function connectToDatabase(): Promise<Mongoose> {
  const mongoUri = process.env.MONGODB_URI?.trim();
  if (!mongoUri) {
    throw new Error("MONGODB_URI environment variable is not configured.");
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(mongoUri, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 5000,
        maxPoolSize: 10,
      })
      .then(async (conn) => {
        // Ensure schema indexes (partial unique phone, createdAt, utmCampaignId) exist
        // once per cold start even when autoIndex is disabled in production.
        await Promise.all([
          User.createIndexes(),
          UtmCampaign.createIndexes(),
          Enquiry.createIndexes(),
        ]);
        return conn;
      })
      .catch((error: unknown) => {
        cached.promise = null;
        throw error;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
