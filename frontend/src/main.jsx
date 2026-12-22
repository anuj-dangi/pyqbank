import { useState, useEffect } from "react"
import { createRoot } from "react-dom/client"
import { BookOpen, Upload, ShieldCheck, LibraryBig } from "lucide-react"
import { api, preview } from "./api"
import Archive from "./Archive"
import Workspace from "./Workspace"
import Admin from "./Admin"
import samples from "./samples.json"

function App() {
  const [page, setPage] = useState(location.hash)
  const [papers, setPapers] = useState(preview ? samples : null)
  const [error, setError] = useState("")

  async function refresh() {
    setError("")
    try {
      setPapers(await api("papers"))
    } catch {
      setError("Could not load papers. Check your connection and try again.")
    }
  }

  useEffect(() => {
    if (!preview) refresh()
    const navigate = () => setPage(location.hash)
    window.addEventListener("hashchange", navigate)
    return () => window.removeEventListener("hashchange", navigate)
  }, [])

  const admin = page === "#admin"
  const contributor = page === "#contributor"
  return <>
    <header>
      <div className="wrap bar">
        <a href="#" className="brand"><BookOpen size={30} />PYQBank</a>
        <nav>
          <a className={!admin && !contributor ? "active" : ""} href="#"><LibraryBig />Browse papers</a>
          <a className={contributor ? "active" : ""} href="#contributor"><Upload />Contributor</a>
          <a className={admin ? "active" : ""} href="#admin"><ShieldCheck />Admin</a>
        </nav>
      </div>
    </header>
    <main className="wrap">
      {error && <p role="alert">{error} <button onClick={refresh}>Retry</button></p>}
      {preview && (admin || contributor) && <p className="empty">This preview is read-only. Start the server to sign in.</p>}
      {admin || contributor ?
        <Workspace key={page} admin={admin} refresh={refresh}>
          <Admin papers={papers} refresh={refresh} />
        </Workspace> : <Archive papers={papers} />}
    </main>
  </>
}

createRoot(document.getElementById("root")).render(<App />)
