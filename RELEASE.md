# Escape Lab – release checklist

## Verified baseline (Phase 34)
- 81 automated Node tests passed.
- Production build and all model pack checks passed.
- Chromium solo smoke, apparatus manipulation and reconnection checks passed.
- All eight classroom scenarios passed API smoke checks.
- A local CI burst test of 40 simulated students, 2,000 HTTP requests: zero errors, p95 14.18 ms, RSS 141 MiB. These are local test results, not live school-network or hosting guarantees.

## Hosting
The static Vercel deployment supports solo practice. Classroom multiplayer requires a continuously running **single-instance Node service**, serving both the compiled front end and /api/escape endpoints at the same HTTPS origin. Do not use an autoscaled/serverless instance with in-memory rooms.

Local: `npm install && npm run build && npm start` (Node 22).
Container: `docker build -t escape-lab .` then `docker run --rm -p 3000:3000 escape-lab`. Configure HTTPS at the reverse proxy for remote use. Use the /healthz readiness route.
Container configuration is supplied but the image build and remote classroom deployment must still be verified.

## Classroom pilot
- Test on the actual school Wi-Fi and managed laptops, with a full class and teacher dashboard.
- Keep one server process running throughout a lesson; restarting it invalidates active sessions.
- Use nicknames rather than full names. Classroom data is temporary and CSV exports are the teacher's responsibility.
- Verify all eight rooms on the school's graphics hardware and phones/tablets as applicable.
- Review question suitability for the particular class; no claim of complete GCSE specification coverage.
- Use the low graphics preset when hardware struggles. Voice is optional; device voices may differ.
- Check accessibility with actual learners. Keyboard navigation, captions and reduced motion are supported, but the visual 3D environment is not a fully nonvisual experience.

## Outstanding release gates
- Latest Phase 35 UI workflow and deployment.
- Production classroom host and a live-network pilot.
- Durable session storage, restart recovery and multi-instance coordination if required.
- Device-level accessibility review and final teacher/student feedback.

No paid hosting has been provisioned by this change.
