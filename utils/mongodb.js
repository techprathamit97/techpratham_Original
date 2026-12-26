import mongoose from "mongoose";

const MONGODB_URL = process.env.MONGODB_URL;

// Cache the connection (and the in-flight connection promise) on the global
// object. A plain module-level variable does NOT survive Next.js dev hot-reloads
// or module re-instantiation, so without this every request re-opened a brand
// new Mongo connection — the main cause of slow data fetching. With the promise
// cached, concurrent "first" requests all await the SAME connect() instead of
// each opening their own (which previously caused a connection storm against
// Atlas and could exhaust its connection limit).
let cached = global._mongooseCache;
if (!cached) {
  cached = global._mongooseCache = { conn: null, promise: null };
}

export async function connectMongo() {
  if (!MONGODB_URL) {
    console.error("❌ MONGODB_URL environment variable is missing");
    throw new Error("Please add your MONGODB_URL to environment variables");
  }

  // Already connected and the socket is healthy → reuse immediately.
  // readyState 1 = connected. If it dropped (0/3) we fall through and reconnect.
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      dbName: "database",
      // Pool sizing: reuse a small pool of sockets instead of one-per-request.
      maxPoolSize: 10,
      minPoolSize: 1,
      // Fail fast instead of hanging for ~30s when the DB is unreachable.
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    };

    cached.promise = mongoose
      .connect(MONGODB_URL, opts)
      .then((m) => m)
      .catch((error) => {
        // Clear the cached promise so the NEXT call can retry a fresh connect
        // instead of being stuck awaiting a permanently-rejected promise.
        cached.promise = null;
        console.error("❌ MongoDB connection error:", error);
        console.error(
          "❌ Connection string:",
          MONGODB_URL ? "Present" : "Missing"
        );
        throw new Error(`Error connecting to MongoDB: ${error.message}`);
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
