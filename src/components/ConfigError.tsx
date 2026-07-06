export function ConfigError() {
  const isProd = import.meta.env.PROD

  return (
    <div className="flex min-h-screen items-center justify-center bg-stone-50 px-4">
      <div className="w-full max-w-lg rounded-2xl border border-amber-200 bg-white p-8 shadow-sm">
        <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-lg">
          ⚠️
        </div>
        <h1 className="text-lg font-extrabold text-stone-900">Supabase is not configured</h1>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          The app needs two environment variables to connect to your database. Without them, nothing can load.
        </p>

        <div className="mt-5 space-y-2 rounded-lg bg-stone-50 p-4 font-mono text-xs text-stone-700">
          <div>VITE_SUPABASE_URL</div>
          <div>VITE_SUPABASE_PUBLISHABLE_KEY</div>
        </div>

        {isProd ? (
          <div className="mt-5 space-y-3 text-sm text-stone-600">
            <p className="font-semibold text-stone-800">On Vercel:</p>
            <ol className="list-decimal space-y-1.5 pl-5">
              <li>
                Open your project → <strong>Settings</strong> → <strong>Environment Variables</strong>
              </li>
              <li>Add both variables above (copy values from your local <code className="rounded bg-stone-100 px-1">.env</code> or Supabase dashboard → API)</li>
              <li>Enable them for Production, Preview, and Development</li>
              <li>
                <strong>Redeploy</strong> — Vite bakes env vars in at build time, so a redeploy is required
              </li>
            </ol>
          </div>
        ) : (
          <div className="mt-5 space-y-3 text-sm text-stone-600">
            <p className="font-semibold text-stone-800">Locally:</p>
            <ol className="list-decimal space-y-1.5 pl-5">
              <li>
                Copy <code className="rounded bg-stone-100 px-1">.env.example</code> to <code className="rounded bg-stone-100 px-1">.env</code>
              </li>
              <li>Fill in your Supabase project URL and publishable key</li>
              <li>Restart the dev server (<code className="rounded bg-stone-100 px-1">npm run dev</code>)</li>
            </ol>
          </div>
        )}
      </div>
    </div>
  )
}
