# syntax=docker/dockerfile:1
FROM node:20-bookworm-slim

ENV DEBIAN_FRONTEND=noninteractive
ENV NODE_ENV=production
ENV REMOTION_CHROME_ARGS="--no-sandbox --disable-setuid-sandbox --disable-dev-shm-usage"

# Install FFmpeg, Chromium runtime deps, and Noto CJK fonts (prevent Chinese tofu boxes)
RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg \
    ca-certificates \
    curl \
    fonts-noto-cjk \
    fonts-noto-color-emoji \
    fontconfig \
    libnss3 \
    libatk1.0-0 \
    libatk-bridge2.0-0 \
    libcups2 \
    libdrm2 \
    libxkbcommon0 \
    libxcomposite1 \
    libxdamage1 \
    libxfixes3 \
    libxrandr2 \
    libgbm1 \
    libasound2 \
    libpango-1.0-0 \
    libcairo2 \
    libnspr4 \
    && fc-cache -fv \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# 1. Install render-worker runtime deps
COPY render-worker/package.json ./
RUN npm install --omit=dev --no-audit --no-fund

# 2. Copy and install Remotion video-studio, ensure browser & pre-bundle at build time
COPY video-studio/package.json video-studio/package-lock.json ./video-studio/
RUN cd video-studio && npm ci --no-audit --no-fund
COPY video-studio/ ./video-studio/
RUN cd video-studio \
    && npx remotion browser ensure \
    && npx remotion bundle src/index.ts --out-dir=/app/remotion-bundle

# 3. Copy worker code and self-contained Edge-TTS + voice/audio/narrative engines (no /api/tts-cache dependency!)
COPY render-worker/worker.js ./worker.js
COPY render-worker/audioDesign.js ./audioDesign.js
COPY cloud-app/edgeTts.js ./edgeTts.js
COPY cloud-app/voiceEngine.js ./voiceEngine.js
COPY cloud-app/narrativeEngine.js ./narrativeEngine.js

CMD ["node", "worker.js"]
