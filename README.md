# AI Content Render Worker

Zero-cost cloud render worker powered by **GitHub Actions + GitHub Releases** for AI Content Factory.

- Triggered via `workflow_dispatch` on `.github/workflows/cloud-render.yml`.
- Synthesizes voiceovers locally with `cloud-app/edgeTts.js`, applies FFmpeg de-AI mastering, renders Remotion compositions (`video-studio/`), and uploads MP4 outputs to Release tag `renders-latest`.
- Required GitHub Actions secrets: `APP_BASE_URL`, `RENDER_WEBHOOK_SECRET`.
