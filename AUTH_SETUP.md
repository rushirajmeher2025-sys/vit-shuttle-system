# Wayline campus authentication

## Before the pilot

1. Open Supabase and confirm the project is running. Compare the project URL with the one in shuttle-backend/.env. The configured hostname failed DNS resolution during local testing. Restore the project if paused. For a replacement project, change SUPABASE_URL and SUPABASE_ANON_KEY in the private backend environment, update the public URL and client key in all copies of wayline-ui/auth-config.js and provide matching Flutter --dart-define=SUPABASE_URL and --dart-define=SUPABASE_ANON_KEY values. Use only the public client key for the apps.
2. Enable email and password login, new account registration and email confirmation. Set the Site URL to the deployed HTTPS app and configure an authorized SMTP sender for student delivery. Email confirmation must be enabled. Automatic confirmation cannot prove ownership of a campus address.
3. Keep the signup confirmation link in the confirmation email. In the Reset Password email template include the text below so both apps can accept an emailed code directly.

    Your Wayline password reset code is {{ .Token }}. Enter this in the app that requested the reset.

4. Review wayline_auth.sql before running it in SQL Editor. This migration assumes the Wayline tables already exist. It affects the entire project's auth.users table and restricts new accounts and email changes to the two VIT domains, including staff. Do not apply it unchanged to a shared Supabase project. It also removes the two permissive database policies from the original schema. Keep service credentials outside the web root. The optional SUPABASE_SECRET_KEY on the backend enables historical logs. Without it, the backend skips these writes and live updates still run.
5. Students use @vitstudent.ac.in and faculty use @vit.ac.in. Only assign a driver after checking their identity with VIT. An authorized operator can set app_metadata.role to driver through the Supabase admin interface or server tools. A client-supplied role is ignored. Sign in again after assignment. Web admin access is separate from Flutter driver access.
6. Test on HTTPS with a consenting student. Create an account, confirm by email and sign in on both platforms. Check returning sessions, sign-out, invalid credentials, password reset and driver denial. The planner stays available to visitors. Payment simulation cannot issue a valid pass or charge money.

## Where to sign in

On the web, use Profile → Sign in → Create account. In Flutter, use Campus services → Student or Faculty → Register. Drivers use the sign-in tab only. For recovery, enter your email and select Forgot password. Use a unique shuttle password.
