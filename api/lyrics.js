import fetch from "node-fetch";

/**
 * Serverless function Vercel
 * GET /api/lyrics?title=Judul&artist=Artis&format=text|lrc
 * - Free tier Musixmatch: umumnya hanya lirik plain (unsynced).
 * - format=lrc akan mencoba subtitle (jika tersedia) lalu fallback ke text.
 */
export default async function handler(req, res) {
  // Basic CORS
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }

  try {
    const { title = "", artist = "", format = "text" } = req.query;
    if (!title || !artist) {
      res.status(400).send("Missing title/artist");
      return;
    }
    const key = process.env.MUSIXMATCH_KEY;
    if (!key) {
      res.status(500).send("Missing MUSIXMATCH_KEY");
      return;
    }

    const base = "https://api.musixmatch.com/ws/1.1";

    // 1) Cari track_id lewat matcher
    const matcherUrl = `${base}/matcher.track.get?q_track=${encodeURIComponent(
      title
    )}&q_artist=${encodeURIComponent(artist)}&apikey=${key}`;
    const matcherRes = await fetch(matcherUrl);
    const matcherJson = await matcherRes.json().catch(() => ({}));
    const trackId = matcherJson?.message?.body?.track?.track_id;

    // Jika tidak dapat track_id, fallback langsung ke plain lyrics matcher.lyrics.get
    const wantLrc = String(format).toLowerCase() === "lrc";
    if (!trackId) {
      const url = `${base}/matcher.lyrics.get?q_track=${encodeURIComponent(
        title
      )}&q_artist=${encodeURIComponent(artist)}&apikey=${key}`;
      const r = await fetch(url);
      const j = await r.json().catch(() => ({}));
      const body = j?.message?.body?.lyrics?.lyrics_body || "";
      const cleaned = body.replace(/\*{2,}.*$/s, "").trim();
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.status(200).send(cleaned || "");
      return;
    }

    // 2) Jika format=lrc, coba ambil subtitle terlebih dahulu
    if (wantLrc) {
      try {
        // musixmatch subtitle API; subtitle_format=lrc untuk format LRC.
        const subUrl = `${base}/track.subtitle.get?track_id=${trackId}&subtitle_format=lrc&apikey=${key}`;
        const subRes = await fetch(subUrl);
        const subJson = await subRes.json().catch(() => ({}));
        const raw = subJson?.message?.body?.subtitle?.subtitle_body || "";
        const lrc = String(raw).trim();
        if (lrc) {
          res.setHeader("Content-Type", "text/plain; charset=utf-8");
          res.status(200).send(lrc);
          return;
        }
      } catch (_) {
        // lanjut fallback ke text di bawah
      }
    }

    // 3) Fallback atau format=text → lyrics plain
    const lyricsUrl = `${base}/track.lyrics.get?track_id=${trackId}&apikey=${key}`;
    const lyricsRes = await fetch(lyricsUrl);
    const lyricsJson = await lyricsRes.json().catch(() => ({}));
    const body = lyricsJson?.message?.body?.lyrics?.lyrics_body || "";
    const cleaned = body.replace(/\*{2,}.*$/s, "").trim();

    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.status(200).send(cleaned || "");
  } catch (e) {
    console.error(e);
    res.status(500).send("Internal error");
  }
}


