import { connectDatabase } from "./database.js"
import mongoose from "mongoose"
import { readFile } from "node:fs/promises"
import { Paper } from "./models.js"
import samples from "../../frontend/src/samples.json" with { type: "json" }

await connectDatabase()
try {
  if (await Paper.exists({})) {
    console.log("Archive already contains papers. Skipping samples.")
  } else {
    for (const { _id, ...paper } of samples.reverse()) {
      const pdf = await readFile(new URL(`../../frontend/public/samples/${_id}.pdf`, import.meta.url))
      await Paper.create({ ...paper, pdf, uploadedBy: "sample" })
    }
    console.log("Added 12 fictional sample papers.")
  }
} finally {
  await mongoose.disconnect()
}
