export const preview = location.protocol === "file:"

export async function api(path, method = "GET", data) {
  if (preview) throw new Error("Start the server to use sign-in and uploads.")

  const session = JSON.parse(sessionStorage.getItem("session"))
  const headers = {}
  if (session) headers.Authorization = "Bearer " + session.token
  const isFile = data instanceof File
  if (data) headers["Content-Type"] = isFile ? "application/pdf" : "application/json"

  const response = await fetch("/api/" + path, {
    method, headers, body: isFile ? data : JSON.stringify(data)
  })
  if (!response.ok) {
    const result = await response.json().catch(() => ({}))
    throw new Error(result.error || "Request failed. Please try again.")
  }
  if (response.status === 200) return response.json()
}
