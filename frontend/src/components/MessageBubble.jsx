import { Bot, User, FileCode2, Sparkles } from 'lucide-react';

export function MessageBubble({ m }) {
  const isUser = m.role === 'user';

  return (
    <div className={`group flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      <div
        className={`
          mt-1 grid h-9 w-9 shrink-0 place-items-center
          rounded-2xl border backdrop-blur-xl
          shadow-[inset_0_1px_1px_rgba(255,255,255,0.15),0_4px_12px_rgba(0,0,0,0.2)]
          ${
            isUser
              ? 'border-blue-300/20 bg-blue-500/15 text-blue-200'
              : 'border-violet-300/20 bg-violet-500/15 text-violet-300'
          }
        `}
      >
        {isUser ? <User size={17} /> : <Bot size={18} />}
      </div>

      {/* Message content */}
      <div
        className={`min-w-0 max-w-[min(820px,88%)] ${
          isUser ? 'items-end' : 'items-start'
        }`}
      >
        {/* Name */}
        <div
          className={`mb-2 flex items-center gap-2 text-xs ${
            isUser ? 'justify-end text-blue-200/60' : 'text-violet-200/60'
          }`}
        >
          {!isUser && <Sparkles size={12} />}
          {isUser ? 'You' : 'CodeBase AI'}
        </div>

        {/* Glass message bubble */}
        <div
          className={`
            relative overflow-hidden rounded-2xl
            px-4 py-3 text-sm leading-7
            backdrop-blur-2xl
            transition-all duration-300

            ${
              isUser
                ? `
                  rounded-tr-md
                  border border-blue-300/20
                  bg-gradient-to-br
                  from-violet-500/20
                  via-purple-500/10
                  to-blue-500/15
                  text-white
                  shadow-[inset_0_1px_1px_rgba(255,255,255,0.16),0_8px_25px_rgba(59,130,246,0.08)]
                `
                : `
                  rounded-tl-md
                  border border-white/15
                  bg-white/[0.055]
                  text-zinc-200
                  shadow-[inset_0_1px_1px_rgba(255,255,255,0.12),0_8px_25px_rgba(0,0,0,0.2)]
                `
            }
          `}
        >
          {/* Glossy highlight */}
          <div
            className="
              pointer-events-none absolute inset-0
              bg-gradient-to-br
              from-white/[0.08]
              via-transparent
              to-transparent
            "
          />

          {/* Message text */}
          <div className="relative z-10">
            {m.loading ? (
              <div className="flex items-center gap-2 text-zinc-400">
                <span className="h-2 w-2 animate-pulse rounded-full bg-violet-400" />
                Searching code and generating an answer...
              </div>
            ) : (
              <div className="whitespace-pre-wrap break-words">{m.content}</div>
            )}
          </div>
        </div>

        {/* Retrieved sources */}
        {m.sources?.length > 0 && (
          <div className="relative mt-4 space-y-3">
            <div className="flex items-center gap-2 px-1">
              <FileCode2 size={14} className="text-violet-300" />

              <span
                className="
                text-[11px] font-semibold uppercase
                tracking-[0.15em] text-zinc-400
              "
              >
                Retrieved sources
              </span>

              <span
                className="
                rounded-full border border-white/10
                bg-white/[0.05] px-2 py-0.5
                text-[10px] text-zinc-400
              "
              >
                {m.sources.length} files
              </span>
            </div>

            {m.sources.map((source, index) => (
              <details
                key={index}
                className="
                  group/source overflow-hidden
                  rounded-2xl
                  border border-white/15
                  bg-white/[0.045]
                  backdrop-blur-2xl
                  shadow-[inset_0_1px_1px_rgba(255,255,255,0.08),0_6px_20px_rgba(0,0,0,0.2)]
                  transition-all duration-300
                  hover:border-violet-400/30
                  hover:bg-white/[0.07]
                "
              >
                <summary
                  className="
                  flex cursor-pointer list-none
                  items-center gap-2 px-3 py-3
                  text-xs text-zinc-300
                "
                >
                  <FileCode2 size={15} className="shrink-0 text-violet-300" />

                  <span className="min-w-0 flex-1 truncate font-medium">
                    {source.file_path}
                  </span>

                  <span className="shrink-0 text-zinc-500">
                    L{source.start_line}–{source.end_line}
                  </span>

                  <span
                    className="
                    shrink-0 rounded-lg
                    border border-emerald-400/15
                    bg-emerald-400/10
                    px-2 py-1 text-emerald-300
                  "
                  >
                    {Number(source.score).toFixed(2)}
                  </span>
                </summary>

                <pre
                  className="
                  max-h-64 overflow-auto
                  border-t border-white/10
                  bg-black/20 p-4
                  text-xs leading-5 text-zinc-300
                "
                >
                  <code>{source.content}</code>
                </pre>
              </details>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
