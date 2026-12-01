import { useState } from 'react';
import { ArrowUp, LockKeyhole } from 'lucide-react';
export function ChatComposer({ disabled, busy, onSend }) {
  const [value, setValue] = useState('');
  return (
    <div className="shrink-0 mb-7 px-4 pb-4 pt-3 sm:px-8 ">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (value.trim() && !disabled && !busy) {
            onSend(value.trim());
            setValue('');
          }
        }}
        className=" mx-auto max-w-4xl
  rounded-3xl
  border border-white/20
  bg-white/[0.07]
  backdrop-blur-2xl
  shadow-[inset_0_1px_1px_rgba(255,255,255,0.15),0_8px_32px_rgba(0,0,0,0.35)]
  hover:border-white/30
  focus-within:border-violet-400/50
  focus-within:shadow-[0_0_25px_rgba(139,92,246,0.15)]
  transition-all duration-300
        "
      >
        <textarea
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
          rows={2}
          disabled={disabled || busy}
          placeholder={
            disabled
              ? 'Select a repository first...'
              : 'Ask a question about your codebase...'
          }
          className="max-h-40 min-h-[62px] w-full resize-y bg-transparent px-4 pt-4 text-md leading-6 text-white outline-none placeholder:text-zinc-600
          "
        />

        <div className="flex flex-row justify-between px-3 pb-3">
          <span className="flex items-center gap-1.5 text-[11px] text-zinc-600"></span>
          <button
            disabled={disabled || busy || !value.trim()}
            className="grid h-9 w-9 place-items-center rounded-xl  text-white bg-gradient-to-r from-violet-800 active:scale-125  via-violet-400-500 to-blue-500disabled:opacity-40"
          >
            <ArrowUp size={18} />
          </button>
        </div>
      </form>
    </div>
  );
}
