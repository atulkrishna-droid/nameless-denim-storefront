# Homepage final audit

Updated 2026-12-10. Source and build verification completed; browser rendering remains unverified.

## Preserved design

- Static DENIM / WITHOUT / LIMITS. opening hero and two original collection calls to action remain.
- Centered original logo/header image treatment, collection mappings, featured catalogue, fit discovery, sample-feedback section, Fit, Fabric, Finish, Instagram, footer and existing typography are unchanged in this pass.
- The One Idea. Every Fit. video remains in its existing lower-homepage section.

## Video correction

- Uses the optimized owner campaign video at `/assets/brand/nameless-campaign-web.mp4`, with the supplied poster.
- Container and video are portrait 9:16, matching the 900×1600 delivery media; `object-fit: cover` does not crop a ratio-matched source.
- Attempts audible autoplay only as the section approaches the viewport. Reduced-motion and Save-Data preferences skip autoplay. `preload="none"` delays media loading until needed.
- If autoplay is rejected, the visible red-accented **Play with sound** control remains. Pause is respected across homepage remounts in the same tab session; playback is never force-restarted after the visitor pauses.
- No mute/sound-off control is present. Original hero and Fit, Fabric, Finish layout were not changed.

## Media evidence

- Original and optimized media report 30.125 seconds, H.264 video and AAC stereo audio at 48 kHz.
- Extracted AAC stream SHA-256 is identical between source and optimized files: `afcee119b2a3f2ebe57e11acf2218d54520c669b76ac89dec8030584f93d19d7`.
- FFmpeg decoded the optimized audio and video streams without errors. This verifies file decoding and stream preservation, not actual speaker/browser audibility.

## Browser status

No screenshot or rendered desktop/mobile assessment was possible. Vite cannot bind in this environment (`EPERM`) and Chrome DevTools reports its Chrome executable missing. No physical Android test was performed.
