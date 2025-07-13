// server/config/database.js
import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

const uri = process.env.MONGODB_URI;
let client;
let db;

export const connectDB = async () => {
  try {
    client = new MongoClient(uri);
    await client.connect();
    console.log("Connected successfully to MongoDB Atlas");
    db = client.db("socialmedia");

    // Store client reference for transactions
    db.client = client;

    return db;
  } catch (error) {
    console.error("MongoDB connection error:", error);
    process.exit(1);
  }
};

export const getDB = () => {
  if (!db) {
    throw new Error("Database not connected");
  }
  return db;
};

export const closeDB = async () => {
  if (client) {
    await client.close();
    console.log("MongoDB connection closed");
  }
};
