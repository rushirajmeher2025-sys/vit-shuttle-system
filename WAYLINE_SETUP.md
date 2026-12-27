# Wayline setup and verification

## Student app

Use Node 22 in shuttle-backend. Run npm ci and node server.js, then open http://localhost:8080. The integrated app uses the same origin. Use HTTPS and forward WebSocket upgrades in production. Opening index.html directly is an offline preview. After a successful hosted visit the service worker caches the app shell and schematic. Live data, external walking directions, authentication and ticket verification need connectivity.

Trips contains saved stops, recent journeys and a weekly class schedule. Flutter puts Trips inside Campus services. Preferences are local to this device. Clear them before sharing a device. Class suggestions run at startup for the next hour. Enable nearest pickup and reminders in settings. Reminders require the app to stay open. Live pickup estimates use distance and reported speed. The schematic and demo travel times are illustrative. Validate coordinates, paths, vehicle capacities, fares and schedules with campus staff before rollout.

## Service configuration

Set server environment variables SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_PUBLISHABLE_KEY from the same project. Only a public publishable key belongs in SUPABASE_PUBLISHABLE_KEY. Set ADMIN_KEY separately for administrative API access. Assign driver role through trusted Supabase app_metadata.role. A role selected in the UI grants no server access.

For Flutter, run flutter pub get and build with --dart-define=WAYLINE_URL=https://your-host --dart-define=SUPABASE_URL=https://your-project.supabase.co --dart-define=SUPABASE_ANON_KEY=your-public-key. Omit trailing slashes. Keep all private keys server-side.

UPI requires RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET and TICKET_DIR on the server. Use a private persistent directory outside the web root and a single backend instance. Never commit order files. Confirm your merchant account supports UPI payment links before rollout. The prototype charges INR 20 for buses 101 and 102. Check payment in Pass after returning from checkout. Staff validate the code from the QR using a reader or manual entry. Tickets expire 30 minutes after payment. Plan reconciliation and refunds before enabling paid rides.

## Acceptance checks

Run node --test wayline.test.js in shuttle-backend. The payment fixture never contacts a bank. Run flutter analyze and flutter test in shuttle_flutter_app. On physical devices check denied location permissions, change of pickup, app resume, GPS updates during a driver shift, occupancy, stale location handling, reminders and QR redemption. Test English, Tamil and Hindi with large text. Secondary labels may still appear in English. Check that the same ticket cannot be redeemed twice. Confirm payment timestamps against an authorized payment response before release.
