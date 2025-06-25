import mongoose from "mongoose";

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error("Te rog adaugă MONGODB_URI în .env.local");
}

export const connectMongoDB = async () => {
  try {
    await mongoose.connect(uri);
  } catch (error) {
    console.log("Eroare la conectare MongoDB: ", error);
  }
};

// Acest export este necesar pentru MongoDBAdapter
import { MongoClient } from "mongodb";
const client = new MongoClient(uri);
const clientPromise = client.connect();
export default clientPromise;