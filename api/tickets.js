export default async function handler(req, res) {
  const SHEET = process.env.SHEET_URL;
  if (!SHEET) return res.status(500).json({ error: "SHEET_URL missing" });
  try {
    if (req.method === "GET") {
      const token = req.query.token || "";
      const r = await fetch(SHEET + "?action=tickets&token=" + encodeURIComponent(token), { redirect: "follow" });
      const j = await r.json().catch(() => ({ error: "bad response" }));
      if (j.error === "unauthorized") return res.status(401).json(j);
      return res.status(r.ok ? 200 : 502).json(j);
    }
    if (req.method === "POST") {
      let b = req.body || {};
      if (typeof b === "string") { try { b = JSON.parse(b) } catch (x) { b = {} } }
      if (b.bot) return res.status(200).json({ ok: true });
      if (!b.token && req.query.token) b.token = req.query.token;
      if (!b.action) {
        if (b.ticket_no && b.status) b.action = "ticket_status";
        else if (b.ticket_no && b.notes !== undefined) b.action = "ticket_note";
        else b.action = "ticket_create";
      }
      const r = await fetch(SHEET, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(b),
        redirect: "follow"
      });
      const t = await r.text();
      let j; try { j = JSON.parse(t) } catch (x) { j = { ok: t.trim() === "ok", raw: t } }
      if (j.error === "unauthorized") return res.status(401).json(j);
      return res.status(200).json(j);
    }
    return res.status(405).json({ error: "method not allowed" });
  } catch (x) {
    return res.status(500).json({ error: String(x.message || x) });
  }
}
