# Wayline setup and verification

## Student app

Use Node 24.12 or later in the 24.x series in shuttle-backend. Run npm ci and node server.js, then open http://localhost:8080. The integrated app uses the same origin. Use HTTPS and forward WebSocket upgrades in production. Opening index.html directly is an offline preview. After a successful hosted visit the service worker caches the app shell and schematic. Live data, external walking directions, authentication and ticket verification need connectivity.

Trips contains saved stops, recent journeys and a weekly class schedule. Flutter puts Trips inside Campus services. Preferences are local to this device. Clear them before sharing a device. Class suggestions run at startup for the next hour. Enable nearest pickup and reminders in settings. In-app reminders require the app to stay open. Optional background delivery is described below. Live pickup estimates use distance and reported speed. The schematic and demo travel times are illustrative. Validate coordinates, paths, vehicle capacities, fares and schedules with campus staff before rollout.

## Service configuration

Set server environment variables SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_PUBLISHABLE_KEY from the same project. Only a public publishable key belongs in SUPABASE_PUBLISHABLE_KEY. The web client also accepts a legacy Supabase anon JWT from SUPABASE_ANON_KEY when the publishable key is omitted. Set ADMIN_KEY separately for administrative API access. Assign driver role through trusted Supabase app_metadata.role. A role selected in the UI grants no server access.

For Flutter, run flutter pub get and build with --dart-define=WAYLINE_URL=https://your-host --dart-define=SUPABASE_URL=https://your-project.supabase.co --dart-define=SUPABASE_ANON_KEY=your-public-key. Omit trailing slashes. Keep all private keys server-side.

UPI requires RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET and TICKET_DIR on the server. Use a private persistent directory outside the web root and a single backend instance. Never commit order files. Confirm your merchant account supports UPI payment links before rollout. The prototype charges INR 20 for buses 101 and 102. Check payment in Pass after returning from checkout. Staff validate the code from the QR using the camera, a reader or manual entry. Tickets expire 30 minutes after payment. Plan reconciliation and refunds before enabling paid rides.

## Acceptance checks

Run node --test wayline.test.js in shuttle-backend. The payment fixture never contacts a bank. Run flutter analyze and flutter test in shuttle_flutter_app. On physical devices check denied location permissions, change of pickup, app resume, GPS updates during a driver shift, occupancy, stale location handling, reminders and QR redemption. Test English, Tamil and Hindi with large text. Secondary labels may still appear in English. Check that the same ticket cannot be redeemed twice. Confirm payment timestamps against an authorized payment response before release.

## Optional trip notifications

Use one backend instance. The server keeps a single reminder per signed-in account in memory, replaced on the next trip stage. A restart clears it. Pickup uses a 400 m radius and destination uses 220 m. These are proximity estimates. The trigger needs fresh driver GPS and expires after one hour. Keep the driver app open during a shift. Enable Reminders for pickup and tap the arrival reminder for the destination. Phone and browser delivery require permission. A service worker caches the standalone web app. Flutter web builds currently use in-app reminders only.

For the standalone web app set VAPID_SUBJECT to an operator contact mailto URI and configure VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY in the hosting secret store. Generate a pair once using the installed web-push CLI in a private terminal. Serve the site over HTTPS and allow notifications. Test on a supported browser for the target device.

For Android and iOS register the final application IDs in Firebase and enable Cloud Messaging. Set GOOGLE_APPLICATION_CREDENTIALS to a protected service account JSON path on the backend only. Pass FCM_PROJECT_ID, FCM_SENDER_ID, FCM_APP_ID and FCM_API_KEY using --dart-define or --dart-define-from-file per mobile build. Use the matching platform Firebase configuration and enable iOS Push Notifications with APNs credentials in Firebase. Configure release signing for both platforms. This implementation uses FCM registration tokens with firebase-admin 13. Migrate the client and server together before removing registration-token support.

## Pilot checklist

Confirm the actual stop coordinates, ordered route paths, headways, hours, fleet IDs, seats, fares and campus support number with VIT. Review account provisioning, access policies, location consent, payment reconciliation and retention. Test on two devices using separate driver and passenger accounts. Confirm rejection of a second driver on the same bus, GPS updates, sign-out, offline restart, permission denial, locked-screen delivery, a camera scan and a repeated scan. Real account, push, payment and hardware checks are outstanding.
