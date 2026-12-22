import { useState } from "react"
import { ArrowDownWideNarrow, ChevronDown, Download, FileText, Search, X } from "lucide-react"
import { preview } from "./api"

export const years = ["I", "II", "III", "IV", "V"]
export const exams = ["Minor 1", "Minor 2", "Minor 3", "Major"]

const levels = [
  ["department", "Department"], ["program", "Programme"], ["year", "Year"],
  ["semester", "Semester"], ["subject", "Subject"]
]

function Select({ label, value, change, options, icon }) {
  return <div className="select">
    {icon}
    <select aria-label={label} value={value} onChange={e => change(e.target.value)}>
      {label !== "Sort" && <option value="">{label}</option>}
      {options.map(item => <option key={item} value={item}>
        {label === "Year" ? "Year " + years[item - 1] : label === "Semester" ? "Sem " + item : item}
      </option>)}
    </select>
    <ChevronDown size={15} />
  </div>
}

export function pdfLink(paper) {
  return preview ? `./samples/${paper._id}.pdf` : `/api/papers/${paper._id}/pdf`
}

function PaperRow({ paper }) {
  const url = pdfLink(paper)
  return <div className="paper row">
    <a className="subject" title={paper.department + " · Open PDF"} href={url} target="_blank" rel="noreferrer">
      <span className="file"><FileText size={21} /></span>
      <span>{paper.subject}
        <small>{paper.code} · {paper.program} · Sem {paper.semester}</small>
      </span>
    </a>
    <span className="prof">{paper.professor}</span>
    <span>{paper.examYear}</span>
    <span className={paper.exam === "Major" ? "tag major" : "tag"}>{paper.exam}</span>
    <a className="download" aria-label={`Download ${paper.subject} ${paper.exam} ${paper.examYear}`} href={url} download={`${paper.code}-${paper.examYear}-${paper.exam}.pdf`}>
      <Download size={16} />Download
    </a>
  </div>
}

export default function Archive({ papers }) {
  const [search, setSearch] = useState("")
  const [filters, setFilters] = useState({})
  const [exam, setExam] = useState("")
  const [sort, setSort] = useState("Newest first")
  const [limit, setLimit] = useState(10)

  function reset() {
    setFilters({})
    setSearch("")
    setExam("")
    setLimit(10)
  }

  let results = papers || []
  const dropdowns = levels.map(([key, label], index) => {
    const options = [...new Set(results.map(p => p[key]))]
    options.sort((a, b) => String(a).localeCompare(String(b), "en", { numeric: true }))
    if (filters[key]) results = results.filter(p => String(p[key]) === filters[key])

    function change(value) {
      const next = { ...filters, [key]: value }
      for (const [field] of levels.slice(index + 1)) delete next[field]
      setFilters(next)
      setLimit(10)
    }

    return <Select key={key} label={label} value={filters[key] || ""} change={change} options={options} />
  })

  const words = search.trim().toLowerCase().replace(/\bprof(essor)?\.?\s+/g, "").split(/\s+/)
  results = results.filter(p => {
    const text = [p.subject, p.code, p.professor, p.examYear, p.exam, p.department, p.program].join(" ").toLowerCase()
    return (!exam || p.exam === exam) && words.every(word => text.includes(word))
  })
  if (sort === "Oldest first") results.sort((a, b) => a.examYear - b.examYear)
  if (sort === "Subject A–Z") results.sort((a, b) => a.subject.localeCompare(b.subject))
  const filtered = search || exam || Object.values(filters).some(Boolean)

  return <>
    <section className="intro">
      <div>
        <h1>Previous year papers</h1>
        <p>Find question papers by subject, professor or exam year.</p>
      </div>
      <img src="./campus.svg" alt="" />
    </section>
    <form className="search" onSubmit={e => {
      e.preventDefault()
      document.getElementById("results").scrollIntoView({ behavior: "smooth" })
    }}>
      <Search size={21} />
      <input type="search" aria-label="Search papers" placeholder="Search papers by subject, code, professor or year..."
        value={search} onChange={e => { setSearch(e.target.value); setLimit(10) }} />
      <button className="primary">Search</button>
    </form>
    <div className="filters">{dropdowns}</div>

    <div id="results">
      <div className="heading">
        <h2>{filtered ? "Results" : "All papers"}</h2>
        {papers && <span className="count">{results.length}</span>}
        {filtered && <button className="link" onClick={reset}><X size={14} />Clear all</button>}
      </div>
      <div className="tools">
        <Select label="Exam type" options={exams} value={exam} change={setExam} />
        <Select label="Sort" icon={<ArrowDownWideNarrow size={16} />} options={["Newest first", "Oldest first", "Subject A–Z"]} value={sort} change={setSort} />
      </div>
    </div>
    <section className="panel">
      <div className="row labels"><span>Subject</span><span>Professor</span><span>Year</span><span>Exam</span><span></span></div>
      {results.slice(0, limit).map(p => <PaperRow paper={p} key={p._id} />)}
      {!results.length && <p className="empty">{!papers ? "Loading papers…" : filtered ? "No matching papers. Try clearing the filters." : "No papers have been uploaded yet."}</p>}
    </section>
    {results.length > limit && <button className="more" onClick={() => setLimit(limit + 10)}>Show more papers</button>}
    {preview && <p className="empty">Offline preview · Fictional sample papers</p>}
  </>
}
