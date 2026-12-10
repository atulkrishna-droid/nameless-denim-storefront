# Android test handoff

Real-device test is still pending. When ready:

1. On the laptop, run `hostname -I` and choose the active private Wi-Fi IPv4 address.
2. Set `.env` to `DEV_ALLOWED_ORIGINS=http://<that-ip>:5173` and preserve `VITE_API_BASE_URL=/api/v1`; restart the API.
3. Start the API with `npm run dev:server` and Vite with `npm run dev -- --host 0.0.0.0`.
4. On the Android phone on the same Wi-Fi, open `http://<that-ip>:5173/` in Chrome.
5. Check `http://<that-ip>:5173/health/live` if API proxy behavior is unclear.

Replace `<that-ip>` each time with the laptop’s current Wi-Fi address. Do not commit it or substitute `localhost`. Full setup, cases and troubleshooting are in `docs/MOBILE_DEVICE_TESTING.md`.

Do not mark Android or viewport tests passed until the phone actually connects and the cases are performed. At this checkpoint the environment could not start ADB, inspect host interfaces, launch a browser, or reach Docker.

To print the URL candidate from the laptop’s current route without baking its address into the project, run:

```sh
printf 'Open in Android Chrome: http://%s:5173/\n' "$(ip -4 route get 1.1.1.1 | awk '{for (i=1; i<=NF; i++) if ($i == "src") {print $(i+1); exit}}')"
```

If that prints no address, use `hostname -I` and select the active private Wi-Fi IPv4 address manually. Use the same address in `DEV_ALLOWED_ORIGINS=http://<ip>:5173`.
