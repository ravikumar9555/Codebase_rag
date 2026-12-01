import { useState } from 'react';
import { X, LoaderCircle } from 'lucide-react';
export function RepositoryModal({ open, busy, close, submit }) {
  const [url, setUrl] = useState('');
  const [branch, setBranch] = useState('');
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit(url.trim(), branch.trim());
        }}
        className="w-full max-w-lg rounded-2xl border border-app-line bg-app-panel p-6"
      >
        <div className="mb-5 flex justify-between">
          <div>
            <h2 className="font-semibold text-white">Add GitHub repository</h2>
            <p className="mt-1 text-sm text-zinc-500">
              Index a public GitHub repository.
            </p>
          </div>
          <button type="button" onClick={close}>
            <X />
          </button>
        </div>
        <label className="mb-1 block text-sm text-zinc-300">
          Repository URL
        </label>
        <input
          required
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          placeholder="https://github.com/owner/repository"
          className="mb-4 w-full rounded-xl border border-app-line bg-app-base p-3 text-sm outline-none focus:border-violet-500"
        />
        <label className="mb-1 block text-sm text-zinc-300">
          Branch (optional)
        </label>
        <input
          value={branch}
          onChange={(event) => setBranch(event.target.value)}
          placeholder="main"
          className="mb-5 w-full rounded-xl border border-app-line bg-app-base p-3 text-sm outline-none focus:border-violet-500"
        />
        <p className="mb-4 text-xs text-amber-200/80">
          Public HTTPS repositories only. Repository code is sent to your local
          Ollama model as context.
        </p>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={close}
            className="px-4 py-2 text-sm text-zinc-400"
          >
            Cancel
          </button>
          <button
            disabled={busy || !url.trim()}
            className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm disabled:opacity-50"
          >
            {busy && <LoaderCircle size={15} className="animate-spin" />}
            {busy ? 'Indexing...' : 'Clone & index'}
          </button>
        </div>
      </form>
    </div>
  );
}
