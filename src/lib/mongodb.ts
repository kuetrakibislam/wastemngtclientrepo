import { MongoClient, type Db } from "mongodb"

/**
 * Single shared MongoDB connection used by Better Auth's MongoDB adapter.
 * Better Auth runs inside Next.js, so this is the only database access in the
 * frontend app. All business data is read and written through the Express API.
 */
const uri = process.env.MONGODB_URI

if (!uri) {
  throw new Error("MONGODB_URI is not configured. Add it to the Next.js .env file.")
}

const databaseName = process.env.MONGODB_DATABASE || "smartwaste"

const globalForMongo = globalThis as unknown as {
  __greenloopMongo?: { client: MongoClient; db: Db }
}

function createMongo() {
  const client = new MongoClient(uri!, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10_000,
  })
  return { client, db: client.db(databaseName) }
}

const mongo = globalForMongo.__greenloopMongo ?? createMongo()

if (process.env.NODE_ENV !== "production") {
  globalForMongo.__greenloopMongo = mongo
}

export const mongoClient = mongo.client
export const mongoDb = mongo.db
