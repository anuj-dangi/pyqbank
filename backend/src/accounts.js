import express from "express"
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto"
import { promisify } from "node:util"
import { Contributor } from "./models.js"

const accounts = express.Router()
const sessions = new Map()
const admin = (process.env.ADMIN_USERNAME || "admin").trim().toLowerCase()
const hash = promisify(scrypt)

accounts.post("/login", async (req, res) => {
  const username = String(req.body?.username || "").trim().toLowerCase()
  const password = req.body?.password
  if (!username || typeof password !== "string" || !password) {
    return res.status(400).json({ error: "Enter your username and password." })
  }

  let user
  if (username === admin && password === process.env.ADMIN_PASSWORD) {
    user = { username, role: "admin" }
  } else {
    const cr = await Contributor.findOne({ username }).select("+passwordHash")
    if (cr) {
      const [salt, saved] = cr.passwordHash.split(":")
      if (timingSafeEqual(await hash(password, salt, 64), Buffer.from(saved, "hex"))) {
        user = { username, role: "contributor", department: cr.department, program: cr.program, year: cr.year }
      }
    }
  }
  if (!user) return res.status(401).json({ error: "Incorrect username or password." })

  const token = randomBytes(32).toString("hex")
  sessions.set(token, user)
  setTimeout(() => sessions.delete(token), 8 * 60 * 60 * 1000).unref()
  res.json({ token, user })
})

export function signedIn(req, res, next) {
  req.token = req.get("Authorization")?.split(" ")[1]
  req.user = sessions.get(req.token)
  if (!req.user) return res.status(401).json({ error: "Please sign in again." })
  next()
}

export function adminOnly(req, res, next) {
  if (req.user.role !== "admin") return res.status(403).json({ error: "Admin access required." })
  next()
}

accounts.post("/logout", signedIn, (req, res) => {
  sessions.delete(req.token)
  res.sendStatus(204)
})

accounts.use("/contributors", signedIn, adminOnly)

accounts.get("/contributors", async (req, res) => {
  res.json(await Contributor.find().sort({ username: 1 }))
})

accounts.post("/contributors", async (req, res) => {
  const { department, program, year, password } = req.body || {}
  const username = String(req.body?.username || "").trim().toLowerCase()
  if (!username || username === admin || typeof password !== "string" || password.length < 8) {
    return res.status(400).json({ error: "Choose a contributor username and a password of at least 8 characters." })
  }

  const salt = randomBytes(16).toString("hex")
  const key = await hash(password, salt, 64)
  await Contributor.create({ username, department, program, year, passwordHash: salt + ":" + key.toString("hex") })
  res.sendStatus(201)
})

accounts.delete("/contributors/:id", async (req, res) => {
  const cr = await Contributor.findByIdAndDelete(req.params.id)
  if (cr) {
    for (const [token, user] of sessions) {
      if (user.username === cr.username) sessions.delete(token)
    }
  }
  res.sendStatus(204)
})

export default accounts
