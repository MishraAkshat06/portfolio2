# Akshat Mishra — Portfolio (v2)

Personal portfolio of Akshat Mishra, B.Tech CSE (AI & ML), JSS Academy of Technical Education, Noida.

Static site (no build step) with a floating "Ask me" assistant in the bottom-left corner.

- `index.html`, `assets/` — the site. Layout based on [vCard](https://github.com/codewithsadee/vcard-personal-portfolio) by codewithsadee (MIT, see `LICENSE`).
- `api/chat.js` — Vercel serverless function for the assistant. It reads the key from the
  `GROQ_API_KEY` environment variable (Vercel → Project → Settings → Environment Variables).
  The key is never sent to the browser; never commit it. Redeploy after changing env vars.
- `resume.pdf` — downloadable resume.
