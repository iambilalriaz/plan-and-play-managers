import mongoose from "mongoose";

// Cache connection on global to survive hot reloads in dev
let cached = global.mongoose || { conn: null, promise: null };

/**
 * Connect to MongoDB using Mongoose.
 * Reuses existing connection if available (serverless-friendly).
 */
export async function connectDB() {
  if (cached.conn) return cached.conn;

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Please define the MONGODB_URI environment variable in .env");
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(uri);
  }

  cached.conn = await cached.promise;
  global.mongoose = cached;
  return cached.conn;
}
