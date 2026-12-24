"use client";

import { useRef, useState } from "react";
import { ArrowRight, ClipboardPaste, Link2, Loader2, X } from "lucide-react";

export interface SampleLink {
  label: string;
  url: string;
  color: string;
}

interface Props {
  url: string;
  onUrlChange: (value: string) => void;
  onSubmit: () => void;
  analyzing: boolean;
  error: string | null;
  disabled?: boolean;
  samples: SampleLink[];
  onSample: (url: string) => void;
}

export function UrlBar({ url, onUrlChange, onSubmit, analyzing, error, disabled, samples, onSample }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [pasting, setPasting] = useState(false);

  const handlePaste = async () => {
    try {
      setPasting(true);
      const text = await navigator.clipboard.readText();
      if (text) onUrlChange(text.trim());
      inputRef.current?.focus();
    } catch {
      inputRef.current?.focus();
    } finally {
      setPasting(false);
    }
  };

  return (
    <div className="w-full">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className={`glass relative rounded-[1.5rem] p-2 transition-shadow duration-300 focus-within:shadow-[0_30px_90px_-30px_color-mix(in_srgb,var(--ember)_45%,transparent)] ${error ? "shake" : ""}`}
        noValidate
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3">
            <Link2 className="h-5 w-5 shrink-0 text-ember" strokeWidth={1.9} aria-hidden="true" />
            <input
              ref={inputRef}
              type="url"
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              value={url}
              onChange={(e) => onUrlChange(e.target.value)}
              placeholder="Paste a supported media link…"
              aria-label="Media URL"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "url-error" : undefined}
              disabled={disabled}
              className="min-w-0 flex-1 bg-transparent text-[0.98rem] font-medium text-ink placeholder:font-normal placeholder:text-faint focus:outline-none disabled:opacity-60"
            />
            {url ? (
              <button
                type="button"
                onClick={() => {
                  onUrlChange("");
                  inputRef.current?.focus();
                }}
                aria-label="Clear link"
                className="focus-ring grid h-7 w-7 shrink-0 place-items-center rounded-full text-faint transition hover:bg-surface hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
            <button
              type="button"
              onClick={handlePaste}
              disabled={pasting || disabled}
              className="focus-ring hidden shrink-0 items-center gap-1.5 rounded-full border border-line px-2.5 py-1.5 text-[0.72rem] font-medium text-muted transition hover:border-line-strong hover:text-ink sm:inline-flex"
            >
              <ClipboardPaste className="h-3.5 w-3.5" />
              Paste
            </button>
          </div>

          <button
            type="submit"
            disabled={analyzing || disabled}
            className="btn-primary focus-ring w-full shrink-0 rounded-[1.05rem] px-6 py-3.5 text-[0.92rem] sm:w-auto"
          >
            {analyzing ? (
              <>
                <Loader2 className="h-4 w-4 spin" />
                Reading link…
              </>
            ) : (
              <>
                Analyze link
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </form>

      {error ? (
        <p id="url-error" role="alert" className="pop-in mt-3 flex items-start justify-center gap-2 px-2 text-center text-[0.84rem] font-medium text-danger">
          <span className="mt-[0.35rem] inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-danger" />
          {error}
        </p>
      ) : (
        <p className="mt-3 text-center text-[0.8rem] text-faint">
          No account. No cookies. Nothing stored after processing.
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <span className="mr-1 text-[0.74rem] uppercase tracking-[0.16em] text-faint">Try</span>
        {samples.map((sample) => (
          <button
            key={sample.url}
            type="button"
            onClick={() => onSample(sample.url)}
            disabled={disabled || analyzing}
            className="focus-ring group inline-flex max-w-full items-center gap-2 rounded-full border border-line bg-surface/40 px-3.5 py-1.5 text-[0.78rem] font-medium text-muted transition hover:-translate-y-0.5 hover:border-line-strong hover:text-ink disabled:opacity-50"
          >
            <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: sample.color }} />
            <span className="truncate">{sample.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
