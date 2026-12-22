import { useState } from "react"
import { LogOut, Upload } from "lucide-react"
import { api } from "./api"
import { exams, years } from "./Archive"

export function Batch({ year, setYear }) {
  return <>
    <label>Department<input required name="department" placeholder="Computer Science" /></label>
    <label>Programme<input required name="program" placeholder="B.Tech" /></label>
    <label>Year<select name="year" value={year} onChange={e => setYear(Number(e.target.value))}>
      {years.map((label, i) => <option value={i + 1} key={label}>{label}</option>)}
    </select></label>
  </>
}

export function Credentials() {
  return <>
    <label>Username<input name="username" required autoCapitalize="none" /></label>
    <label>Password<input name="password" type="password" required minLength={8} /></label>
  </>
}

function UploadForm({ user, refresh }) {
  const [year, setYear] = useState(user.year || 1)
  const [message, setMessage] = useState("")
  const [saving, setSaving] = useState(false)
  const current = new Date().getFullYear()

  async function upload(event) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = new FormData(form)
    const file = fields.get("pdf")
    fields.delete("pdf")
    if (!file.size || file.size > 10 * 1024 * 1024) return setMessage("Choose a PDF of up to 10 MB.")
    if (user.role === "contributor") {
      fields.set("department", user.department)
      fields.set("program", user.program)
      fields.set("year", user.year)
    }
    setSaving(true)
    setMessage("")
    try {
      await api("papers?" + new URLSearchParams(fields), "POST", file)
      form.reset()
      setYear(user.year || 1)
      setMessage("Paper added to the archive.")
      refresh()
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSaving(false)
    }
  }

  return <form className="panel box" onSubmit={upload}>
    <h2>Upload a paper</h2>
    {user.year && <p>{user.department} · {user.program} · Year {years[user.year - 1]}</p>}
    <div className="fields">
      {!user.year && <Batch year={year} setYear={setYear} />}
      <label>Semester<select name="semester" key={year}>
        <option>{year * 2 - 1}</option><option>{year * 2}</option>
      </select></label>
      <label>Subject<input required name="subject" placeholder="Data Structures" /></label>
      <label>Course code<input required name="code" placeholder="CS201" /></label>
      <label>Professor<input required name="professor" placeholder="A. Sharma" /></label>
      <label>Exam year<input required name="examYear" type="number" min="1900" max={current} defaultValue={current} /></label>
      <label>Exam type<select name="exam">{exams.map(exam => <option key={exam}>{exam}</option>)}</select></label>
    </div>
    <label>Question paper (PDF, up to 10 MB)<input required type="file" name="pdf" accept="application/pdf" /></label>
    <p>Only upload papers you have permission to share publicly.</p>
    <button disabled={saving} className="primary"><Upload size={17} />{saving ? "Uploading…" : "Upload paper"}</button>
    <p role="status">{message}</p>
  </form>
}

export default function Workspace({ admin, refresh, children }) {
  const [session, setSession] = useState(() => JSON.parse(sessionStorage.getItem("session")))
  const [error, setError] = useState("")
  const title = admin ? "Admin" : "Contributor"

  async function login(event) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget))
    try {
      const result = await api("login", "POST", data)
      sessionStorage.setItem("session", JSON.stringify(result))
      setSession(result)
      setError("")
    } catch (err) {
      setError(err.message)
    }
  }

  async function logout() {
    try {
      await api("logout", "POST")
    } catch (err) {
      setError(err.message)
    }
    sessionStorage.removeItem("session")
    setSession(null)
  }

  if (!session) return <form className="panel box login" onSubmit={login}>
    <h2>{title} sign in</h2>
    <p>{admin ? "Manage contributors and papers." : "Use the account provided by your admin."}</p>
    <Credentials />
    <button className="primary">Sign in</button>
    <p role="alert">{error}</p>
  </form>

  return <section className="workspace">
    <div className="bar">
      <h1>{title}</h1>
      <button onClick={logout}><LogOut size={16} />Sign out</button>
    </div>
    <p>Signed in as {session.user.username}</p>
    {admin && session.user.role !== "admin" ? <p role="alert">Admin access required. Sign out to switch accounts.</p>
      : admin ? children : <UploadForm user={session.user} refresh={refresh} />}
  </section>
}
