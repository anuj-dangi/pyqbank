import accounts, { signedIn, adminOnly } from "./accounts.js"
import express from "express"
import { fileURLToPath } from "node:url"
import { Paper } from "./models.js"

export const app = express()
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

const readPdf = express.raw({ type: "application/pdf", limit: "10mb" })

app.post("/api/papers", signedIn, readPdf, async (req, res) => {
  const pdf = req.body
  if (!Buffer.isBuffer(pdf) || pdf.toString("ascii", 0, 5) !== "%PDF-" || !pdf.includes("%%EOF")) {
    return res.status(400).json({ error: "Select a valid PDF file." })
  }
  const { department, program, year, semester, subject, code, professor, examYear, exam } = req.query
  const user = req.user
  if (user.role === "contributor" &&
      (department !== user.department || program !== user.program || Number(year) !== user.year)) {
    return res.status(403).json({ error: "You can only upload for your assigned batch." })
  }

  await Paper.create({
    department, program, year, semester, subject, code, professor, examYear, exam,
    uploadedBy: user.username, pdf
  })
  res.sendStatus(201)
})

app.delete("/api/papers/:id", signedIn, adminOnly, async (req, res) => {
  await Paper.findByIdAndDelete(req.params.id)
  res.sendStatus(204)
})

app.use((err, req, res, next) => {
  if (err.status === 413) return res.status(413).json({ error: "The file is too large. Maximum size is 10 MB." })
  if (err.code === 11000) return res.status(409).json({ error: "This entry already exists." })
  if (err.name === "ValidationError" || err.name === "CastError" || err.status === 400) {
    return res.status(400).json({ error: "Check the fields and try again." })
  }
  console.error(err)
  res.status(500).json({ error: "Something went wrong. Try again later." })
})

