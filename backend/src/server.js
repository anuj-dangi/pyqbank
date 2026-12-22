import accounts, { signedIn, adminOnly } from "./accounts.js"
import express from "express"
import mongoose from "mongoose"
import { fileURLToPath } from "node:url"
import { Paper } from "./models.js"

const app = express()
app.use(express.json())
app.use("/api", accounts)
app.use(express.static(fileURLToPath(new URL("../../frontend/public/", import.meta.url)), {
  index: "index.html"
}))

app.get("/api/papers", async (req, res) => {
  const papers = await Paper.find().select("-uploadedBy -__v").sort({ examYear: -1, _id: -1 })
  res.json(papers)
})

app.get("/api/papers/:id/pdf", async (req, res) => {
  const paper = await Paper.findById(req.params.id).select("pdf")
  if (!paper) return res.status(404).send("Paper not found.")
  res.set("X-Content-Type-Options", "nosniff").type("pdf").send(paper.pdf)
})

app.use((err, req, res, next) => {
  if (err.code === 11000) return res.status(409).json({ error: "This entry already exists." })
  if (err.name === "ValidationError" || err.name === "CastError" || err.status === 400) {
    return res.status(400).json({ error: "Check the fields and try again." })
  }
  console.error(err)
  res.status(500).json({ error: "Something went wrong. Try again later." })
})

await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/pyqbank")
const port = process.env.PORT || 5000
app.listen(port, () => console.log(`PYQBank running at http://localhost:${port}`))
