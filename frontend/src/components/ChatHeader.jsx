import { Sparkles, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
export function ChatHeader({ repo, open, toggle }) {
  return (
    <header className="flex h-[66px] shrink-0 items-center justify-between border-b border-zinc-500 bg-app-base px-5">
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={toggle}
          className="rounded-lg p-2 text-zinc-500 hover:bg-app-elevated"
        >
          {open ? <PanelLeftClose size={25} /> : <PanelLeftOpen size={25} />}
        </button>
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-white">
            {repo ? `${repo.owner}/${repo.name}` : 'CodeBase AI'}
          </div>
        </div>
      </div>
      <div className="hidden items-center gap-2 rounded-full border border-app-line px-3 py-1.5 text-xs uppercase text-zinc-400 sm:flex">
        <Sparkles size={13} className="text-violet-300" /> Ravi Kumar
      </div>
    </header>
  );
}
