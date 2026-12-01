import { Code2, Plus, Trash2, Github, MessageSquarePlus } from 'lucide-react';
export function Sidebar(p) {
  const repoChats = p.items.filter((chat) => chat.repoId === p.repoId);
  return (
    <aside className="flex h-full w-[280px] shrink-0 flex-col border-r border-zinc-600 bg-app-panel">
      <div className="flex items-center gap-3 border-b  border-zinc-600 p-3">
        <div className="grid h-9 w-9 place-items-center rounded-2xl bg-violet-500/15 text-violet-300">
          <Code2 />
        </div>
        <div>
          <b className="text-white">CodeBase AI</b>
          <p className="text-xs text-zinc-500 pl-2">Repository assistant</p>
        </div>
      </div>
      <div className="p-3">
        <button
          onClick={p.onNew}
          disabled={!p.repoId}
          className="flex w-full items-center justify-center gap-6 rounded-lg bg-zinc-600 px-3 py-2.5 text-sm hover:bg-zinc-500 disabled:opacity-40  active:scale-95 "
        >
          <MessageSquarePlus size={16} />
          New Chart
        </button>
      </div>
      <section className="px-3 pb-3">
        <div className="mb-2 flex justify-between px-1 text-xs font-semibold uppercase tracking-wider text-zinc-500">
          <span>Repositories</span>
          <button onClick={p.onAdd}>
            <Plus size={16} className="hover:scale-150" />
          </button>
        </div>
        <div className="max-h-40 space-y-1 overflow-y-auto">
          {p.repos.map((repo) => (
            <button
              key={repo.id}
              onClick={() => p.onRepo(repo.id)}
              className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm ${p.repoId === repo.id ? ' text-white active:scale-95' : 'text-zinc-400 hover:bg-violet-500/10 scale-95'}`}
            >
              <Github size={14} />
              <span className="truncate">
                {repo.owner}/{repo.name}
              </span>
            </button>
          ))}
        </div>
      </section>
      <div className="mx-3 border-t border-zinc-600" />
      <section className="flex min-h-0 flex-1 flex-col px-3 py-3">
        <div className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-zinc-500">
          {p.repoId ? 'Recents ' : 'Select a repository'}
        </div>
        <div className="min-h-0 flex-1 space-y-1 overflow-y-auto pr-1">
          {repoChats.map((chat) => (
            <div
              key={chat.id}
              className={`group flex rounded-lg ${p.active === chat.id ? 'bg-app-elevated text-zinc-400 active:scale-95 hover:bg-violet-500/10' : 'hover:bg-violet-500/10 scale-95 text-zinc-500'}`}
            >
              <button
                onClick={() => p.onChat(chat.id)}
                className="min-w-0 flex-1 truncate px-2.5 py-2 text-left text-sm text-zinc-300"
              >
                {chat.title}
              </button>
              <button
                onClick={() => p.onRemove(chat.id)}
                className="mr-1 px-1 text-zinc-600 opacity-0 group-hover:opacity-100"
              >
                <Trash2 size={13} className="hover:scale-150" />
              </button>
            </div>
          ))}
          {p.repoId && repoChats.length === 0 && (
            <p className="px-2 py-3 text-xs text-zinc-600">
              No chats for this repository yet.
            </p>
          )}
        </div>
      </section>
      <div className="border-t  border-zinc-600 p-3 text-xs text-zinc-600  ">
        React · Axios · FastAPI · PGvector · Ollama
      </div>
    </aside>
  );
}
