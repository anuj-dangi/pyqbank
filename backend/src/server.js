import mongoose from "mongoose"
import { app } from "./app.js"

if (!process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD.length < 8) {
  throw new Error("Set ADMIN_PASSWORD in backend/.env to at least 8 characters.")
}

await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/pyqbank")
const port = process.env.PORT || 5000
app.listen(port, () => console.log(`PYQBank running at http://localhost:${port}`))
