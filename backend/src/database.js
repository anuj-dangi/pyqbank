import mongoose from "mongoose"

export async function connectDatabase() {
  const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/pyqbank"
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 })
  } catch (error) {
    if (error.message.includes("ECONNREFUSED 127.0.0.1:27017")) {
      console.error("MongoDB is offline. In backend, run: docker compose up -d --wait")
      console.error("Then retry your command. For a remote database, check MONGO_URI in backend/.env.")
    } else {
      console.error("MongoDB connection failed. Check MONGO_URI and database access.", error.name)
    }
    process.exit(1)
  }
}
