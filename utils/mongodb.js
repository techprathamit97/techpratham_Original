import mongoose from "mongoose";

/**
 * Reuse ONE Mongoose connection across every API call, and (in dev) across hot
 * reloads, by caching it on the global object.
 *
 * Why this file was rewritten:
 *   The old version tracked connectivity with a plain `isConnected` boolean
 *   that was set to `true` once and never reset. When the server later dropped
 *   the socket (idle timeout, network blip, MongoDB Atlas recycling the
 *   connection), `connectMongo()` still returned immediately and handed back a
 *   DEAD connection. Queries then sat buffered until they timed out — which
 *   looked like "the database is slow / taking too long" and then
 *   "the connection broke on the server".
 *
 * The fix: trust mongoose's real `connection.readyState` instead of a stale
 * flag, and cache the in-flight connect promise so a burst of requests can't
 * open a burst of connections.
 *
 *   readyState: 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
 */

let cached = global._mongoose;
if (!cached) {
  cached = global._mongoose = { promise: null };
}

export async function connectMongo() {
  if (!process.env.MONGODB_URL) {
    console.error("❌ MONGODB_URL environment variable is missing");
    throw new Error("Please add your MONGODB_URL to environment variables");
  }

  // Already connected — reuse the live connection.
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  // A connect is already in progress (e.g. mongoose auto-reconnecting after a
  // drop). Wait for that to finish instead of opening a competing connection.
  if (mongoose.connection.readyState === 2) {
    return mongoose.connection.asPromise();
  }

  // A connect WE started is still in flight — await the same promise so many
  // simultaneous requests share one attempt.
  if (cached.promise) {
    return cached.promise;
  }

  const opts = {
    dbName: "database",
    maxPoolSize: 10, // cap concurrent sockets so we never exhaust the server
    minPoolSize: 1, // keep one socket warm to avoid cold-start latency
    serverSelectionTimeoutMS: 10000, // fail fast if the DB is unreachable
    socketTimeoutMS: 45000, // reclaim a dead socket instead of hanging forever
    family: 4, // skip slow/failing IPv6 lookups on some hosts
  };

  cached.promise = mongoose
    .connect(process.env.MONGODB_URL, opts)
    .then((m) => {
      // Clear the cached promise once resolved so that if the connection later
      // drops, the next call can start a fresh connect instead of being stuck
      // on an old (resolved) promise that points at a dead connection.
      cached.promise = null;
      return m.connection;
    })
    .catch((error) => {
      // Reset so the next request retries rather than being permanently stuck
      // on a rejected promise.
      cached.promise = null;
      console.error("❌ MongoDB connection error:", error);
      console.error(
        "❌ Connection string:",
        process.env.MONGODB_URL ? "Present" : "Missing"
      );
      throw new Error(`Error connecting to MongoDB: ${error.message}`);
    });

  return cached.promise;
}
