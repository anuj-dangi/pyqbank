import test from "node:test"
import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { Paper } from "./models.js"
import samples from "../../frontend/src/samples.json" with { type: "json" }

const { _id, ...example } = samples[0]
const paper = { ...example, pdf: Buffer.from("test"), uploadedBy: "cr" }

test("both semesters are allowed for each study year", async () => {
  for (let year = 1; year <= 5; year++) {
    for (const semester of [2 * year - 1, 2 * year]) {
      await new Paper({ ...paper, year, semester }).validate()
    }
  }
})

test("reject papers outside the batch or exam format", async () => {
  for (const invalid of [
    { semester: 5 }, { semester: 3.5 }, { year: 6, semester: 11 },
    { exam: "Minor 4" }, { examYear: 2024.5 }, { professor: " " }, { pdf: null }
  ]) {
    await assert.rejects(new Paper({ ...paper, ...invalid }).validate(), { name: "ValidationError" })
  }
})

test("each sample has a matching PDF and valid metadata", async () => {
  for (const { _id, ...fields } of samples) {
    const pdf = await readFile(new URL(`../../frontend/public/samples/${_id}.pdf`, import.meta.url))
    assert.equal(pdf.toString("ascii", 0, 5), "%PDF-")
    await new Paper({ ...fields, pdf, uploadedBy: "sample" }).validate()
  }
})
