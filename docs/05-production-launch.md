# Production Launch Checklist

## Firebase
- Enable Email/Password and Google sign-in in Firebase Authentication.
- Deploy `firestore.rules` and `storage.rules`.
- Add the web Firebase config values to the hosting environment from `.env.example`.
- Add native Firebase config files:
  - iOS: `ios/App/App/GoogleService-Info.plist`
  - Android: `android/app/google-services.json`

## AI Backend
- Deploy the `/api/ai-chat` endpoint or set `VITE_AI_BACKEND_URL` to your backend.
- Configure `GEMINI_API_KEY` as a server-only secret.
- Add backend rate limits and audit logging before public launch.

## Payments
- Connect a real billing provider.
- Set `VITE_PAYMENT_CHECKOUT_URL` to a checkout or billing backend URL.
- Use payment webhooks to update `users/{uid}.subscriptionTier`.

## Push Notifications
- Configure APNs for iOS and FCM for Android.
- Use saved tokens in `users/{uid}/pushTokens` from a trusted backend or scheduled function.
- Do not send medical diagnosis language in notification payloads.

## App Store / Play Store
- Replace placeholder app icon and screenshots.
- Complete privacy nutrition labels / Data Safety forms.
- Publish terms, privacy policy, deletion instructions, and medical disclaimer.
- Test account deletion, data export, report upload, booking, checkout, and push notifications on real devices.
