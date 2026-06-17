# Online Deployment

## Target

Deploy the World Cup prediction app to Vercel so it can be opened from other devices.

## Required Environment Variables

Set these in Vercel Project Settings -> Environment Variables for Production:

```bash
GEMINI_API_KEY=your_google_ai_studio_key
GEMINI_MODEL=gemini-3.1-flash-lite
IMAGE_PROVIDER=cloudflare
CLOUDFLARE_ACCOUNT_ID=your_cloudflare_account_id
CLOUDFLARE_API_TOKEN=your_cloudflare_workers_ai_token
CLOUDFLARE_IMAGE_MODEL=@cf/black-forest-labs/flux-1-schnell
```

`GEMINI_IMAGE_MODEL` is optional. The production image path uses Cloudflare first.

## Deploy From Terminal

Run from the project root:

```bash
cd /Users/lemon/Documents/PRD/worldcup-demo-main
npm run build
npm install -g vercel
vercel login
vercel
```

For the first deploy, use Vercel's prompts:

```text
Set up and deploy? yes
Which scope? your account
Link to existing project? no
Project name? worldcup-demo
Directory? ./
Override settings? no
```

Then open the Vercel dashboard and add the environment variables above.

After environment variables are saved, run:

```bash
vercel --prod
```

## Verify

Replace `YOUR_URL` with the production URL:

```bash
open https://YOUR_URL.vercel.app/api/health
open https://YOUR_URL.vercel.app/api/poster-visual?home=%E8%91%A1%E8%90%84%E7%89%99\&away=%E5%BE%B7%E5%9B%BD
open https://YOUR_URL.vercel.app/worldcup
```

Expected:

- `/api/health` returns JSON with `ok: true`, `gemini: true`, `cloudflareImage: true`.
- `/api/poster-visual` returns an image.
- `/worldcup` opens on mobile and desktop.
- A full prediction flow shows text first, then share image.
