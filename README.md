# mxm-proxy-vercel

Proxy untuk ambil lirik Musixmatch (serverless, Vercel).

## Endpoint

GET `/api/lyrics?title=Judul&artist=Artis&format=text|lrc`

- `title` (wajib): judul lagu
- `artist` (wajib): nama artis
- `format` (opsional): `text` (default) atau `lrc`
  - `lrc`: mencoba mengambil subtitle (LRC) jika tersedia; jika tidak, fallback ke plain text.

## Catatan
- Free tier Musixmatch biasanya hanya menyediakan lirik plain (unsynced). Akses subtitle/LRC bisa membutuhkan tier premium atau izin khusus.
- CORS diaktifkan (`*`) dan preflight `OPTIONS` ditangani.

## Konfigurasi

Environment variable yang harus diset:

- `MUSIXMATCH_KEY` — API key Musixmatch

## Deploy

1. Fork/clone repo ini
2. Set `MUSIXMATCH_KEY` di Vercel Project Settings → Environment Variables
3. Deploy ke Vercel

## Contoh

- Plain text:
  `/api/lyrics?title=Shape%20of%20You&artist=Ed%20Sheeran`
- LRC (dengan fallback):
  `/api/lyrics?title=Shape%20of%20You&artist=Ed%20Sheeran&format=lrc`
"# mxm-proxy-vercel" 
