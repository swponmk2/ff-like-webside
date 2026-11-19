const express = require("express");
const rateLimit = require("express-rate-limit");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.UCBOT_API_KEY;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const API_BASE = "https://fflikes.ucbot.net";

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const limiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, error: "অনেকবার চেষ্টা হয়েছে। ১ মিনিট পরে আবার চেষ্টা করুন।" }
});

function validUid(uid) {
  return typeof uid === "string" && /^[0-9]{7,15}$/.test(uid);
}

async function callUcBot(endpoint, params = {}) {
  if (!API_KEY) throw new Error("সার্ভারে UCBOT_API_KEY সেট করা হয়নি।");
  const url = new URL(API_BASE + endpoint);
  url.searchParams.set("api_key", API_KEY);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, String(value));
  }
  const response = await fetch(url, { method: "GET", signal: AbortSignal.timeout(15000) });
  let data;
  try { data = await response.json(); }
  catch { throw new Error("API থেকে সঠিক JSON response পাওয়া যায়নি।"); }
  if (!response.ok || data.success === false) {
    const err = new Error(data.error || `API error (${response.status})`);
    err.status = response.status;
    throw err;
  }
  return data;
}

app.post("/api/like", limiter, async (req, res) => {
  const { uid, likes } = req.body || {};
  if (!validUid(uid)) {
    return res.status(400).json({ success: false, error: "UID অবশ্যই ৭–১৫ সংখ্যার হতে হবে।" });
  }
  if (!["100", "200"].includes(String(likes))) {
    return res.status(400).json({ success: false, error: "১০০ অথবা ২০০ Likes নির্বাচন করুন।" });
  }
  try {
    const endpoint = String(likes) === "200" ? "/like200" : "/like";
    const result = await callUcBot(endpoint, { uid, server_name: "BD" });
    res.json(result);
  } catch (e) {
    res.status(e.status || 502).json({ success: false, error: e.message || "সার্ভারে সমস্যা হয়েছে।" });
  }
});

// Admin-only API status. Never expose account usage publicly.
app.get("/api/admin/status", async (req, res) => {
  if (!ADMIN_PASSWORD || req.get("x-admin-password") !== ADMIN_PASSWORD) {
    return res.status(401).json({ success: false, error: "অনুমতি নেই।" });
  }
  try {
    res.json(await callUcBot("/status"));
  } catch (e) {
    res.status(e.status || 502).json({ success: false, error: e.message });
  }
});

// Subscription management is admin-only to prevent visitors creating paid jobs.
app.post("/api/admin/subscribe", async (req, res) => {
  if (!ADMIN_PASSWORD || req.get("x-admin-password") !== ADMIN_PASSWORD) {
    return res.status(401).json({ success: false, error: "অনুমতি নেই।" });
  }
  const { uid, days, likes } = req.body || {};
  if (!validUid(uid) || !Number.isInteger(Number(days)) || Number(days) < 1 || Number(days) > 365 || !["100", "200"].includes(String(likes))) {
    return res.status(400).json({ success: false, error: "UID, ১–৩৬৫ দিন এবং ১০০/২০০ Likes সঠিকভাবে দিন।" });
  }
  try {
    res.json(await callUcBot("/subscribe", { uid, days, likes }));
  } catch (e) {
    res.status(e.status || 502).json({ success: false, error: e.message });
  }
});

app.get("/health", (_req, res) => res.json({ ok: true }));

app.listen(PORT, () => console.log(`FF Like website running on port ${PORT}`));