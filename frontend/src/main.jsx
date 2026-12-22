import { useState, useEffect } from "react"
import { createRoot } from "react-dom/client"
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
  const workspace = admin || contributor
  return <>
    <main className="wrap">
      {workspace && <a className="home" href="#">← Search papers</a>}
      {workspace && error && <p role="alert">{error} <button onClick={refresh}>Retry</button></p>}
      {preview && workspace && <p className="empty">This preview is read-only. Start the server to sign in.</p>}
      {workspace ?
        <Workspace key={page} admin={admin} refresh={refresh}>
          <Admin papers={papers} refresh={refresh} />
        </Workspace> : <Archive papers={papers} error={error} refresh={refresh} />}
    </main>
    <footer>
      <nav aria-label="Staff">
        <a aria-current={contributor ? "page" : undefined} href="#contributor">Contributor</a>
        <span aria-hidden="true">◆</span>
        <a aria-current={admin ? "page" : undefined} href="#admin">Admin</a>
      </nav>
    </footer>
  </>
}

createRoot(document.getElementById("root")).render(<App />)
