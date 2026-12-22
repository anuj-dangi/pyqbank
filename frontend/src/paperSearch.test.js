import test from "node:test"
import assert from "node:assert/strict"
import samples from "./samples.json" with { type: "json" }
import { searchPapers, resultPage } from "./paperSearch.js"

const paper = samples.find(p => p._id === "CS201-2025-1")

test("blank, unmatched and empty archive searches show no groups", () => {
  for (const query of ["", "   ", "CS201 algebra"]) {
    assert.deepEqual(searchPapers(samples, query), [])
  }
  assert.deepEqual(searchPapers([], "CS201"), [])
})

test("CS201 returns newest first and keeps all available exams in order", () => {
  const groups = searchPapers([...samples].reverse(), " cs201 ")
  assert.deepEqual(groups.map(g => g.papers.map(p => p._id)), [
    ["CS201-2025-1", "CS201-2025-2", "CS201-2025-3", "CS201-2025-4"],
    ["CS201-2022-4"]
  ])
})

test("all words must match across course, professor, programme and year", () => {
  for (const query of ["  PROF. Sharma   structures ", "data Professor sharma 2025", "Computer B.Tech CS201 2025"]) {
    const groups = searchPapers(samples, query)
    assert.equal(groups.length, 1)
    assert.equal(groups[0].papers.length, 4)
    assert.equal(groups[0].papers[0]._id, paper._id)
  }
})

test("an exam query returns the matching set including companion PDFs", () => {
  const groups = searchPapers(samples, "CS201 minor 2")
  assert.equal(groups.length, 1)
  assert.equal(groups[0].papers.length, 4)
})

test("results can narrow to an exam and reverse year order without changing the original groups", () => {
  const groups = searchPapers(samples, "CS201")
  const majors = resultPage(groups, { exam: "Major", order: "oldest" })
  assert.deepEqual(majors.groups.map(g => g.papers.map(p => p._id)), [
    ["CS201-2022-4"], ["CS201-2025-4"]
  ])
  assert.equal(majors.count, 2)
  const minors = resultPage(groups, { exam: "Minor 2" })
  assert.equal(minors.groups.length, 1)
  assert.equal(minors.groups[0].papers[0]._id, "CS201-2025-2")
  assert.equal(resultPage(groups).count, 5)
  assert.equal(groups[0].papers.length, 4)
})

test("the page limit counts whole groups and the total counts all matching papers", () => {
  const groups = searchPapers(samples, "CS201")
  const first = resultPage(groups, { limit: 1 })
  assert.deepEqual(first.groups, [groups[0]])
  assert.equal(first.groups[0].papers.length, 4)
  assert.equal(first.count, 5)
  assert.equal(first.hasMore, true)
  assert.equal(resultPage(groups, { limit: 2 }).hasMore, false)
  assert.equal(resultPage(groups, { exam: "Minor 1", limit: 1 }).hasMore, false)
})

test("different course offerings stay separate and duplicate exams remain accessible", () => {
  const duplicate = { ...paper, _id: "second" }
  for (const [field, value] of Object.entries({
    department: "Maths", program: "M.Tech", year: 3, semester: 4,
    code: "CS202", subject: "Data Science", professor: "R. Kumar", examYear: 2024
  })) {
    const other = { ...paper, _id: "other", [field]: value }
    const groups = searchPapers([paper, other, duplicate], "data")
    assert.equal(groups.length, 2, field)
    assert.deepEqual(groups.find(g => g.papers.includes(paper)).papers, [paper, duplicate])
  }
})
