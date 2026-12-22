import mongoose from "mongoose"

const name = { type: String, required: true, trim: true, maxlength: 100 }
const batch = {
  department: name,
  program: name,
  year: { type: Number, required: true, enum: [1, 2, 3, 4, 5] }
}

export const Contributor = mongoose.model("Contributor", {
  ...batch,
  username: { ...name, unique: true, lowercase: true },
  passwordHash: { type: String, required: true, select: false }
})

const paperSchema = new mongoose.Schema({
  ...batch,
  semester: { type: Number, required: true, min: 1, max: 10 },
  subject: name,
  code: { ...name, uppercase: true },
  professor: name,
  examYear: { type: Number, required: true, min: 1900, max: new Date().getFullYear() },
  exam: { type: String, required: true, enum: ["Minor 1", "Minor 2", "Minor 3", "Major"] },
  uploadedBy: name,
  pdf: { type: Buffer, required: true, select: false }
})

paperSchema.pre("validate", function () {
  if (!Number.isInteger(this.semester) || Math.ceil(this.semester / 2) !== this.year) {
    this.invalidate("semester", "Choose a semester for the selected year.")
  }
  if (!Number.isInteger(this.examYear)) {
    this.invalidate("examYear", "Enter a valid exam year.")
  }
})

paperSchema.index(
  { department: 1, program: 1, semester: 1, code: 1, examYear: 1, professor: 1, exam: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } }
)

export const Paper = mongoose.model("Paper", paperSchema)
