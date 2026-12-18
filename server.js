require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const { Pool } = require("pg");
const path = require("path");

const app = express();
const port = process.env.PORT || 3000;
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false
});

app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public")));
app.use("/api/", rateLimit({ windowMs: 15 * 60 * 1000, limit: 30 }));

async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS appointments (
      id BIGSERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      phone VARCHAR(40) NOT NULL,
      email VARCHAR(160),
      vehicle VARCHAR(100) NOT NULL,
      service VARCHAR(100) NOT NULL,
      preferred_date DATE,
      preferred_time VARCHAR(40),
      postcode VARCHAR(20),
      notes TEXT,
      status VARCHAR(20) NOT NULL DEFAULT 'new',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
}

app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true, database: "connected" });
  } catch {
    res.status(503).json({ ok: false, database: "unavailable" });
  }
});

app.post("/api/appointments", async (req, res) => {
  const { name, phone, email, vehicle, service, preferredDate, preferredTime, postcode, notes, website } = req.body || {};
  if (website) return res.status(400).json({ error: "Invalid request." }); // honeypot
  if (!name || !phone || !vehicle || !service) return res.status(400).json({ error: "Please complete the required fields." });
  if ([name, phone, email, vehicle, service, postcode, notes].some(v => typeof v === "string" && v.length > 1000)) {
    return res.status(400).json({ error: "One or more fields are too long." });
  }
  try {
    const result = await pool.query(
      `INSERT INTO appointments (name, phone, email, vehicle, service, preferred_date, preferred_time, postcode, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`,
      [name.trim(), phone.trim(), email?.trim() || null, vehicle.trim(), service, preferredDate || null, preferredTime || null, postcode?.trim() || null, notes?.trim() || null]
    );
    res.status(201).json({ ok: true, reference: `PUG-${String(result.rows[0].id).padStart(4, "0")}` });
  } catch (err) {
    console.error("Appointment save failed:", err.message);
    res.status(503).json({ error: "We couldn't save your request right now. Please contact us on WhatsApp." });
  }
});

app.post("/api/admin/login", (req, res) => {
  const { password } = req.body || {};
  if (!process.env.ADMIN_PASSWORD || password !== process.env.ADMIN_PASSWORD) return res.status(401).json({ error: "Incorrect password." });
  res.json({ ok: true, token: process.env.SESSION_SECRET });
});

app.get("/api/admin/appointments", async (req, res) => {
  if (!process.env.SESSION_SECRET || req.headers.authorization !== `Bearer ${process.env.SESSION_SECRET}`) return res.status(401).json({ error: "Unauthorised." });
  try {
    const result = await pool.query("SELECT * FROM appointments ORDER BY created_at DESC LIMIT 200");
    res.json(result.rows);
  } catch {
    res.status(503).json({ error: "Database unavailable." });
  }
});

app.patch("/api/admin/appointments/:id", async (req, res) => {
  if (!process.env.SESSION_SECRET || req.headers.authorization !== `Bearer ${process.env.SESSION_SECRET}`) return res.status(401).json({ error: "Unauthorised." });
  const allowed = ["new", "contacted", "confirmed", "completed", "cancelled"];
  if (!allowed.includes(req.body.status)) return res.status(400).json({ error: "Invalid status." });
  try {
    await pool.query("UPDATE appointments SET status=$1 WHERE id=$2", [req.body.status, req.params.id]);
    res.json({ ok: true });
  } catch {
    res.status(503).json({ error: "Could not update appointment." });
  }
});

app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

initDb().then(() => app.listen(port, () => console.log(`Platinum demo running on ${port}`)))
  .catch(err => { console.error("Database setup failed:", err.message); process.exit(1); });
