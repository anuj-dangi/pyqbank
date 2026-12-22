import { connectDatabase } from "./database.js"
import { app } from "./app.js"

if (!process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD.length < 8) {
  throw new Error("Set ADMIN_PASSWORD in backend/.env to at least 8 characters.")
}

await connectDatabase()
const port = process.env.PORT || 5000
app.listen(port, () => console.log(`PYQBank running at http://localhost:${port}`))
