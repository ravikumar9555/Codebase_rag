import { useEffect, useRef } from 'react';
import { Code2, Sparkles, ArrowUpRight } from 'lucide-react';
import { MessageBubble } from './MessageBubble';

export function ChatWindow({ messages, repo, onPrompt }) {
  const bottom = useRef(null);

  useEffect(() => {
    bottom.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'end',
    });
  }, [messages]);

  const suggestions = [
    'Explain the project architecture',
    'Where is authentication implemented?',
    'Which files define API routes?',
    'Where is database access handled?',
  ];

  return (
    <div className="relative min-h-0 flex-1 overflow-hidden bg-[#08090d]">
      {/* Ambient background lighting */}
      <div
        className="
        pointer-events-none absolute -top-40 left-1/4
        h-96 w-96 rounded-full
        bg-purple-600/[0.12] blur-[120px]
      "
      />

      <div
        className="
        pointer-events-none absolute bottom-0 right-0
        h-96 w-96 rounded-full
        bg-blue-600/[0.10] blur-[130px]
      "
      />

      <div
        className="
        pointer-events-none absolute top-1/2 left-1/2
        h-72 w-72 -translate-x-1/2 -translate-y-1/2
        rounded-full bg-violet-500/[0.05] blur-[110px]
      "
      />

      {/* Chat content */}
      <div className="relative z-10 h-full min-h-0 overflow-y-auto px-4 py-7 sm:px-8">
        {!messages.length ? (
          /* Empty chat screen */
          <div className="flex min-h-full items-center justify-center py-10">
            <div className="w-full max-w-2xl text-center">
              {/* Glass icon */}
              <div
                className="
                mx-auto mb-6 grid h-16 w-16 place-items-center
                rounded-3xl
                border border-white/20
                bg-white/[0.07]
                text-violet-300
                backdrop-blur-2xl
                shadow-[inset_0_1px_1px_rgba(255,255,255,0.15),0_8px_30px_rgba(139,92,246,0.12)]
              "
              >
                <Code2 size={30} />
              </div>

              <div className="mb-2 flex items-center justify-center gap-2">
                <Sparkles size={16} className="text-violet-400" />
                <span className="text-xs font-medium uppercase tracking-[0.2em] text-violet-300/80">
                  AI Code Assistant
                </span>
              </div>

              <h1
                className="
                text-2xl font-semibold tracking-tight
                text-white sm:text-3xl
              "
              >
                Understand your codebase
              </h1>

              <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-zinc-400">
                {repo
                  ? `This chat belongs to ${repo.owner}/${repo.name}. Ask questions about this repository.`
                  : 'Add and select a GitHub repository, then ask questions.'}
              </p>

              {/* Suggestion cards */}
              {repo && (
                <div className="mt-9 grid gap-3 text-left sm:grid-cols-2">
                  {suggestions.map((question, index) => (
                    <button
                      key={question}
                      onClick={() => onPrompt(question)}
                      className="
                        group relative overflow-hidden
                        flex min-h-[76px] items-center justify-between gap-3
                        rounded-2xl border border-white/15
                        bg-white/[0.045]
                        px-4 py-4
                        text-sm text-zinc-300
                        backdrop-blur-2xl
                        shadow-[inset_0_1px_1px_rgba(255,255,255,0.08),0_8px_24px_rgba(0,0,0,0.2)]
                        transition-all duration-300
                        hover:-translate-y-1
                        hover:border-violet-400/40
                        hover:bg-white/[0.09]
                        hover:shadow-[0_8px_30px_rgba(139,92,246,0.12)]
                      "
                    >
                      {/* Glossy highlight */}
                      <span
                        className="
                        pointer-events-none absolute inset-0
                        bg-gradient-to-br from-white/[0.07]
                        via-transparent to-transparent
                        opacity-70
                      "
                      />

                      <span className="relative z-10">
                        <span className="mb-1 block text-[10px] text-violet-300/70">
                          SUGGESTION 0{index + 1}
                        </span>
                        <span className="block">{question}</span>
                      </span>

                      <ArrowUpRight
                        size={17}
                        className="
                          relative z-10 shrink-0
                          text-zinc-500
                          transition-all duration-300
                          group-hover:-translate-y-1
                          group-hover:translate-x-1
                          group-hover:text-violet-300
                        "
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Messages */
          <div className="mx-auto flex max-w-4xl flex-col gap-7">
            {messages.map((message) => (
              <MessageBubble key={message.id} m={message} />
            ))}

            <div ref={bottom} />
          </div>
        )}
      </div>
    </div>
  );
}
