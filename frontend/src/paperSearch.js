export const exams = ["Minor 1", "Minor 2", "Minor 3", "Major"]

function normalize(text) {
  return text.toLowerCase().trim().replace(/\s+/g, " ")
}

export function searchPapers(papers, query) {
  const words = normalize(query).replace(/\bprof(essor)?\.? /g, "").match(/\bminor [123]\b|\S+/g)
  if (!words) return []

  const groups = new Map()
  for (const paper of papers) {
    const { subject, code, department, program, year, semester, professor, examYear } = paper
    const fields = [subject, code, department, program, year, semester, professor, examYear]
    const key = JSON.stringify(fields.map(value => normalize(String(value))))
    if (!groups.has(key)) groups.set(key, { key, papers: [] })
    const group = groups.get(key)
    group.papers.push(paper)
    // Match individual papers but show the entire offering, even for an exam query.
    const text = normalize([subject, code, department, program, "year", year,
      "semester", semester, professor, examYear, paper.exam].join(" "))
    if (words.every(word => text.includes(word))) group.matched = true
  }

  const results = [...groups.values()].filter(group => group.matched)
  for (const group of results) {
    group.papers.sort((a, b) => exams.indexOf(a.exam) - exams.indexOf(b.exam))
  }
  return results.sort((a, b) => b.papers[0].examYear - a.papers[0].examYear)
}

export function resultPage(matches, { exam, order, limit } = {}) {
  let groups = matches
  if (exam) {
    groups = groups
      .map(group => ({ ...group, papers: group.papers.filter(paper => paper.exam === exam) }))
      .filter(group => group.papers.length)
  }
  if (order === "oldest") groups = [...groups].reverse()

  const count = groups.reduce((total, group) => total + group.papers.length, 0)
  const visible = groups.slice(0, limit)
  return { groups: visible, count, hasMore: visible.length < groups.length }
}
