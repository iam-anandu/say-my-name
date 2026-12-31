"use client";

import { useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import type { Speech } from "@/lib/speech";

const buttonStyles = {
  primary: "bg-accent text-on-accent",
  dark: "bg-ink text-paper",
  outline: "border-2 border-ink text-ink",
  link: "text-ink underline decoration-2 underline-offset-4",
};

export function Button({
  look = "primary",
  className = "",
  ...props
}: ComponentProps<"button"> & { look?: keyof typeof buttonStyles }) {
  return (
    <button
      type="button"
      className={`min-h-12 cursor-pointer rounded-xl px-5 py-2.5 text-lg font-bold active:translate-y-px ${buttonStyles[look]} ${className}`}
      {...props}
    />
  );
}

export function Field({
  label,
  help,
  id,
  className = "",
  ...props
}: ComponentProps<"input"> & { label: string; help?: string; id: string }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-bold">
        {label}
      </label>
      <input
        id={id}
        aria-describedby={help ? `${id}-help` : undefined}
        className={`block min-h-13 w-full rounded-xl border-2 border-ink bg-surface px-4 text-lg placeholder:text-muted ${className}`}
        {...props}
      />
      {help && (
        <p id={`${id}-help`} className="mt-1.5 text-muted">
          {help}
        </p>
      )}
    </div>
  );
}

/** Moves focus to the new step's heading, so keyboard and screen reader users follow along. */
export function StepHeading({ children, focus = true }: { children: ReactNode; focus?: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!focus) return;
    window.scrollTo(0, 0);
    ref.current?.focus({ preventScroll: true });
  }, [focus]);
  return (
    <h2 ref={ref} tabIndex={-1} className="text-2xl leading-tight font-bold outline-none">
      {children}
    </h2>
  );
}

export function PlayButton({
  id,
  text,
  lang,
  speech,
}: {
  id: string;
  text: string;
  /** Null for Latin letters. */
  lang: string | null;
  speech: Speech;
}) {
  if (!speech.canPlay(lang)) {
    // Without any speech at all, the note about opening a browser covers Latin spellings.
    return lang ? <p className="text-muted">No preview on this device</p> : null;
  }
  const playing = speech.playing === id;
  return (
    <Button
      look="outline"
      onClick={() => speech.play(id, text, lang)}
      className="inline-flex shrink-0 items-center justify-center gap-2 px-4!"
    >
      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 shrink-0 fill-current">
        {playing ? (
          <path d="M1 6h3v4H1zM6.5 1h3v14h-3zM12 5h3v6h-3z" />
        ) : (
          <path d="M3 1.5v13l11-6.5z" />
        )}
      </svg>
      Play <span className="sr-only" lang={lang ?? undefined}>{text}</span>
    </Button>
  );
}

/** For people who know IPA. Everyone else can skip it. */
export function Ipa({ children }: { children: string }) {
  return (
    <p className="text-sm text-muted">
      IPA: <span lang="und-fonipa">{children}</span>
    </p>
  );
}

export function SpeechNote({ speech }: { speech: Speech }) {
  return (
    <div role="status">
      {speech.unavailable ? (
        <div className="rounded-xl border-2 border-ink bg-surface p-4">
          <p className="font-bold">Open in your browser to hear it</p>
          <p className="mt-1">
            Inside Instagram, tap the menu (three dots) at the top and choose the option to open in
            your browser. You can also carry on without sound.
          </p>
        </div>
      ) : (
        <p className="text-muted">
          This is only a preview from your phone or browser. Your AI&apos;s voice may say it
          differently.
        </p>
      )}
    </div>
  );
}
