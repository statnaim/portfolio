import { FIREBASE_DATABASE_ID, FIREBASE_PROJECT_ID } from '../../firebase/config';

export function AdminSetupGuide() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-6 space-y-4">
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          Firebase Configuration &amp; First-Admin Setup
        </h2>
        <div className="text-sm text-slate-600 dark:text-slate-300 space-y-2 leading-relaxed">
          <p>
            <strong>Project ID:</strong>{' '}
            <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
              {FIREBASE_PROJECT_ID}
            </code>
          </p>
          <p>
            <strong>Firestore Database:</strong>{' '}
            <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
              {FIREBASE_DATABASE_ID}
            </code>
          </p>
          <ol className="list-decimal pl-5 space-y-1.5 pt-2">
            <li>
              Enable <strong>Google</strong> sign-in in Firebase Console &rarr; Authentication &rarr;
              Sign-in method, and enable <strong>Cloud Firestore</strong> and{' '}
              <strong>Firebase Storage</strong>.
            </li>
            <li>
              Deploy <code className="font-mono text-xs">firestore.rules</code> and{' '}
              <code className="font-mono text-xs">storage.rules</code> to your Firebase project via{' '}
              <code className="font-mono text-xs">firebase deploy --only firestore:rules,storage</code>.
            </li>
            <li>
              Sign in with Google using your authorized administrator account. Firestore Security
              Rules enforce both <code className="font-mono text-xs">email_verified == true</code> and
              server-side allowlist verification.
            </li>
            <li>
              To authorize an additional administrator, add a document in Firestore under{' '}
              <code className="font-mono text-xs">admins/&lt;firebase_uid&gt;</code> with fields{' '}
              <code className="font-mono text-xs">uid</code>, <code className="font-mono text-xs">email</code>,{' '}
              <code className="font-mono text-xs">role: &quot;admin&quot;</code>, and{' '}
              <code className="font-mono text-xs">createdAt</code>.
            </li>
          </ol>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-6 space-y-3">
        <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          Uploading CV, Profile Photo, Research PDFs &amp; Project Images
        </h3>
        <ol className="list-decimal pl-5 space-y-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          <li>
            Use the <strong>Media Library</strong> or the upload controls inside{' '}
            <em>Profile &amp; SEO</em>, <em>Projects</em>, <em>Research</em>, <em>Blog</em>, or{' '}
            <em>Education &amp; Skills</em>.
          </li>
          <li>
            Alternatively, paste any verified <code className="font-mono text-xs">https://</code>{' '}
            hosted file URL directly into the URL field.
          </li>
        </ol>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-6 space-y-3">
        <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          GitHub Pages &amp; Custom Domain Deployment
        </h3>
        <ol className="list-decimal pl-5 space-y-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          <li>
            Create a GitHub repository (e.g., <code className="font-mono text-xs">username.github.io</code>{' '}
            or <code className="font-mono text-xs">naim-portfolio</code>) and push your source code.
          </li>
          <li>
            Run <code className="font-mono text-xs">npm run build</code> (or configure GitHub Actions
            to build and publish the <code className="font-mono text-xs">dist/</code> directory to{' '}
            <code className="font-mono text-xs">gh-pages</code>).
          </li>
          <li>
            In Firebase Console &rarr; Authentication &rarr; Settings &rarr; Authorized domains, add
            your <code className="font-mono text-xs">*.github.io</code> domain and any custom domain.
          </li>
          <li>
            To connect a custom domain, add a <code className="font-mono text-xs">CNAME</code> record
            pointing to <code className="font-mono text-xs">username.github.io</code> at your DNS
            registrar, enter the domain in GitHub Pages Settings, enable Enforce HTTPS, and update
            the Canonical URL in <em>Profile &amp; SEO</em>.
          </li>
        </ol>
      </div>
    </div>
  );
}
