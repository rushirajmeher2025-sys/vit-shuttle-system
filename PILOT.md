# Wayline student pilot

The planner uses provisional geometry and times. It does not establish that a bus is operating. Confirm stop coordinates, ordered routes in each direction, first and last departures by day, capacity, closures and accessibility with campus transport. Replace the provisional data together in shuttle-backend/routes.js, wayline-ui/planner.js and Flutter lib/rider.dart and lib/wayline.dart. Keep the served public files in sync.

## Services
- Existing vit-shuttle has the student sync, merge and demo pass functions. For a fresh environment review wayline_auth.sql, wayline_student_sync.sql then wayline_demo.sql. The last file is a reconstructed setup script, not a production dump. Compare definitions before migrating. Never rerun create scripts on the live project.
- Use a public HTTPS origin with WebSocket upgrade support. Serve shuttle-backend/public with the Node service. Configure SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY. Build Flutter with --dart-define=WAYLINE_URL=https://your-host. Register the deployment URL in Supabase Auth. Keep service credentials out of client builds.
- Use a single backend instance while shift state and alerts are in memory. Restarts clear them. Configure Firebase and Web Push before promising background reminders.
- Confirm staff accounts and bus assignments independently. Only a trusted operator should set role and shuttle_id in app_metadata. Never promote a student for testing. Confirm scanner assignment enforcement in the live database before a staff pilot.
- Passes simulate INR 20, expire in 15 minutes and cannot authorize travel. No payment keys are required.

## Acceptance checks
Use a dedicated student account and authorized staff test account. Save two different stops from separate offline devices, reconnect and check both survive. Remove one and verify the other remains. Check sign-out isolation. Issue two passes for one bus. Reject the first, a wrong bus and an expired code. Accept the latest once only. Test GPS loss, opposite direction, a full vehicle, incident and shift termination on campus. Verify notification delivery with the app closed. Confirm support contact, data retention, release signing and iOS testing before distribution.
