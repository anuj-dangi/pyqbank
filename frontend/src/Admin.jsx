import { useEffect, useState } from "react"
import { Trash2 } from "lucide-react"
import { api } from "./api"
import { years, pdfLink } from "./Archive"
import { Batch, Credentials } from "./Workspace"

export default function Admin({ papers, refresh }) {
  const [contributors, setContributors] = useState([])
  const [year, setYear] = useState(1)
  const [message, setMessage] = useState("")
  const [query, setQuery] = useState("")

  async function load() {
    try {
      setContributors(await api("contributors"))
    } catch (err) {
      setMessage(err.message)
    }
  }
  useEffect(() => { load() }, [])

  async function add(event) {
    event.preventDefault()
    const form = event.currentTarget
    try {
      await api("contributors", "POST", Object.fromEntries(new FormData(form)))
      form.reset()
      setYear(1)
      setMessage("Contributor added.")
      load()
    } catch (err) {
      setMessage(err.message)
    }
  }

  async function remove(path, name) {
    if (!confirm("Remove " + name + "?")) return
    try {
      await api(path, "DELETE")
      setMessage("")
      if (path.startsWith("papers/")) refresh()
      else load()
    } catch (err) {
      alert(err.message)
    }
  }

  const matches = (papers || []).filter(p =>
    [p.subject, p.code, p.professor, p.examYear, p.exam].join(" ").toLowerCase().includes(query.trim().toLowerCase())
  )

  return <>
    <form className="panel box" onSubmit={add}>
      <h2>Add contributor</h2>
      <p>Assign a class representative to one year. Use a password of at least 8 characters.</p>
      <div className="fields">
        <Batch year={year} setYear={setYear} />
        <Credentials />
      </div>
      <button className="primary">Add contributor</button>
      <p role="status">{message}</p>
    </form>

    <section className="panel box">
      <h2>Contributors ({contributors.length})</h2>
      {contributors.map(cr => <div className="entry" key={cr._id}>
        <span>{cr.username}<small>{cr.department} · {cr.program} · Year {years[cr.year - 1]}</small></span>
        <button type="button" onClick={() => remove("contributors/" + cr._id, cr.username)}>Revoke</button>
      </div>)}
    </section>

    <section className="panel box">
      <div className="bar"><h2>Papers</h2><a className="link" href="#contributor">Upload paper</a></div>
      <input type="search" aria-label="Find paper" placeholder="Find a paper" value={query} onChange={e => setQuery(e.target.value)} />
      {matches.map(p => <div className="entry" key={p._id}>
        <a href={pdfLink(p)} target="_blank" rel="noreferrer">{p.code} · {p.subject}
          <small>{p.program} · Sem {p.semester} · {p.professor} · {p.examYear} · {p.exam}</small>
        </a>
        <button aria-label={"Delete " + p.subject}
          onClick={() => remove("papers/" + p._id, [p.subject, p.professor, p.examYear, p.exam].join(" · "))}>
          <Trash2 size={16} />
        </button>
      </div>)}
      {!matches.length && <p>No papers found.</p>}
    </section>
  </>
}
