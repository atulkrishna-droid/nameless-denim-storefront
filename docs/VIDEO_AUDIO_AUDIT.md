# Video and audio audit

Updated 2026-12-10.

- Owner source: `public/assets/brand/incoming/Nameless_1_2.mp4` — H.264 1440×2560, AAC stereo at 48 kHz, 30.125 seconds, 132,834,311 bytes.
- Permanent optimized delivery: `public/assets/brand/nameless-campaign-web.mp4` — H.264 900×1600, AAC stereo at 48 kHz, same duration, 8,753,098 bytes. Poster: `public/assets/brand/nameless-campaign-poster.webp`, 720×1280.
- Source and optimized AAC packet-stream SHA-256 match exactly: `afcee119b2a3f2ebe57e11acf2218d54520c669b76ac89dec8030584f93d19d7`. FFmpeg decoded optimized video and audio without errors.
- Video remains in the existing lower One Idea. Every Fit. section, not the opening hero. The 9:16 video, 9:16 poster and 9:16 container preserve the source composition. Responsive width scales with no aspect-ratio layout shift; media is lazy-started near view and `preload="none"`.
- When the section nears view, the component attempts playback with `muted=false` and full volume. Browsers may reject audible autoplay; the failure is announced and the visible red-accented **Play with sound** control remains.
- Reduced-motion preference and Save-Data skip autoplay. Explicit visitor pause is stored in session storage so a route remount does not force playback again. Play/pause/retry is the only control; no mute/sound-off toggle exists.
- File stream presence and decoding were verified. Browser autoplay acceptance, audio output through device speakers, playback transitions and visual loading were **not** tested because the server/browser runtime is unavailable. Do not claim actual audible playback success.
