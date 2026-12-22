import { useRef, useState } from "react"
import { Download, Search } from "lucide-react"
import { preview } from "./api"
import { exams, resultPage, searchPapers } from "./paperSearch"

export { exams }
export const years = ["I", "II", "III", "IV", "V"]
const pageSize = 10

export function pdfLink(paper) {
  return preview ? `./samples/${paper._id}.pdf` : `/api/papers/${paper._id}/pdf`
}

function PaperGroup({ papers }) {
  const { subject, code, professor, examYear, department, program, year, semester } = papers[0]
  return <article className="offering">
    <div className="bar">
      <h2>{subject}</h2>
      <strong>{examYear}</strong>
    </div>
    <p>{code} · {professor}</p>
    <p>{department} · {program} · Year {years[year - 1]} · Semester {semester}</p>
    <ul className="exams">
      {papers.map(paper => {
        const url = pdfLink(paper)
        const label = `${paper.exam} · ${code} · ${professor} · ${examYear}`
        return <li key={paper._id}>
          <a href={url} target="_blank" rel="noreferrer" aria-label={`Open ${label} PDF`}>{paper.exam}</a>
          <a href={url} download={`${code}-${examYear}-${paper.exam}.pdf`}
            aria-label={`Download ${label} PDF`} title="Download PDF"><Download size={17} /></a>
        </li>
      })}
    </ul>
  </article>
}

export default function Archive({ papers, error, refresh }) {
  const input = useRef(null)
  const [query, setQuery] = useState("")
  const [exam, setExam] = useState("")
  const [order, setOrder] = useState("newest")
  const [limit, setLimit] = useState(pageSize)
  const matches = query && papers ? searchPapers(papers, query) : []
  const { groups, count, hasMore } = resultPage(matches, { exam, order, limit })

  function submit(event) {
    event.preventDefault()
    setQuery(input.current.value.trim())
    setExam("")
    setOrder("newest")
    setLimit(pageSize)
  }

  function clear() {
    input.current.value = ""
    setQuery("")
    input.current.focus()
  }

  return <div className={query ? "archive" : "archive cover"}>
    <div className="frontispiece">
      <div className="ornament" aria-hidden="true">
        <svg viewBox="0 0 80 48" width="72" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M40 12Q26 2 9 6v32q18-4 31 5 13-9 31-5V6q-17-4-31 6v31"/>
          <path d="M9 10H4v32q19-3 36 3 17-6 36-3V10h-5M15 13q9-1 19 3m-19 3q9-1 19 3m-19 3q9-1 19 3m12-12q10-4 19-3m-19 9q10-4 19-3m-19 9q10-4 19-3"/>
        </svg>
      </div>
      <h1>PYQBank</h1>
      <p>Previous year question papers</p>
    </div>
    <form role="search" className="search" onSubmit={submit}>
      <Search size={20} aria-hidden="true" />
      <input ref={input} type="search" aria-label="Search papers by subject, code, professor or year"
        placeholder="Subject, code, professor or year" onChange={e => {
          if (!e.target.value.trim()) setQuery("")
        }} />
      <button className="primary">Search</button>
    </form>
    {query && <section className="results">
      <div className="bar">
        <p role="status">{error ? "Search unavailable" : !papers ? "Loading papers…" :
          `${count} ${count === 1 ? "paper" : "papers"} for “${query}”`}</p>
        <button className="link" onClick={clear}>Clear</button>
      </div>
      {error && <p role="alert">{error} <button onClick={refresh}>Retry</button></p>}
      {!error && matches.length > 0 && <div className="result-options">
        <label>Exam
          <select value={exam} onChange={event => {
            setExam(event.target.value)
            setLimit(pageSize)
          }}>
            <option value="">All exams</option>
            {exams.map(name => <option key={name}>{name}</option>)}
          </select>
        </label>
        <label>Sort by
          <select value={order} onChange={event => {
            setOrder(event.target.value)
            setLimit(pageSize)
          }}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </label>
      </div>}
      {!error && papers && !count && <p className="empty">{papers.length ?
        (matches.length ? "No papers for this exam. Choose All exams to see every match." :
          "No matches. Try another subject, course code or professor.") : "No papers have been uploaded yet."}</p>}
      {groups.map(group => <PaperGroup key={group.key} papers={group.papers} />)}
      {hasMore && <button className="more" onClick={() => setLimit(limit + pageSize)}>Show more results</button>}
      {preview && <p className="empty">Offline preview · Fictional sample papers</p>}
    </section>}
  </div>
}
