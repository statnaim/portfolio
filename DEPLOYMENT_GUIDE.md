# NAIM Portfolio & Admin Platform — Setup & Deployment Guide

## 1. Firebase Configuration & Security Rules
- **Configuration**: `firebase-applet-config.json` stores the public web client Firebase configuration (`projectId`, `apiKey`, `authDomain`, `storageBucket`, `messagingSenderId`, `appId`, `measurementId`). Never store Firebase service account private keys or admin credentials in frontend code.
- **Firestore Rules (`firestore.rules`)**:
  - Public visitors can only read published content (`published == true` or `status == 'published'`).
  - Private collections (`messages`, `analytics`, `admins`, `users`, `media`) are blocked from public reads.
  - Contact form (`messages`) allows validated public `create` only (`read == false`, server timestamp `request.time`).
  - Visitor analytics (`analytics`) allows validated append-only `create` events without PII.
  - Only verified administrators (`request.auth.token.email_verified == true` and server-side allowlist / `/admins/{uid}`) can mutate content.
  - Deploy Firestore & Storage rules together with: `firebase deploy --only firestore:rules,storage`
- **Storage Rules (`storage.rules`)**:
  - Restricts uploads under `portfolio/{profile,hero,media,projects,research,blog,certificates,cv}` to verified administrators with file size (`< 10 MB`) and MIME type (`image/*` or `application/pdf`) checks.

## 2. First Administrator Setup
1. Ensure **Google** sign-in provider is enabled in Firebase Console &rarr; Authentication &rarr; Sign-in method, and **Cloud Firestore** + **Firebase Storage** are enabled.
2. Open `/admin` (or `/admin.html`) and click **Continue with Google**.
3. Sign in with your authorized administrator email.
4. To authorize additional admins, add a document in Firestore under `admins/{uid}` with `{ uid, email, role: "admin", createdAt }`.

## 3. Uploading Media & Managing Content in `/admin`
- **Profile Photo & CV PDF**: Open `/admin` &rarr; **Profile & SEO**, click **Upload File** (or paste a verified `https://` URL), and click **Save Profile & SEO Settings**.
- **Projects, Research PDFs, Blog Articles, Education & Certificates**: Use the respective tabs in `/admin` to create, edit, publish/unpublish, feature, or delete records.

## 4. GitHub Repository & GitHub Pages Deployment
1. Initialize and push to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial portfolio release"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. Build static production assets (`dist/`):
   ```bash
   npm install
   npm run build
   ```
3. Publish the `dist/` directory to GitHub Pages (via GitHub Actions or `gh-pages` branch).
   - If deploying to a project subpath (`https://<user>.github.io/<repo>/`), set `base: '/<repo>/'` in `vite.config.ts` before building.
4. Add your GitHub Pages domain (and any custom domain) to Firebase Console &rarr; Authentication &rarr; Settings &rarr; **Authorized domains**.

## 5. Connecting a Custom Domain
1. Add your custom domain inside GitHub Repository &rarr; **Settings &rarr; Pages &rarr; Custom domain**.
2. Create DNS records at your domain provider (`A` records pointing to GitHub Pages IPs for apex domains, or a `CNAME` record pointing to `<your-username>.github.io` for `www` subdomains).
3. Enable **Enforce HTTPS** in GitHub Pages settings.
4. Update the **Canonical URL** and **Custom Domain** fields in `/admin` &rarr; **Profile & SEO** and authorize the domain in Firebase Authentication.
