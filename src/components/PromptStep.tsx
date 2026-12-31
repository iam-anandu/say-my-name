"use client";

import { useEffect, useRef, useState } from "react";
import { copyText, shareApp } from "@/lib/browser";
import { APP_NAME, APP_TAGLINE, LIMITS } from "@/lib/config";
import { buildPrompt, editDisplay, type Choice } from "@/lib/prompt";
import type { Speech } from "@/lib/speech";
import { toSpeech } from "@/lib/text";
import { Respelling } from "./Respelling";
import { Button, Field, PlayButton, SpeechNote, StepHeading } from "./ui";

export function PromptStep({
  name,
  choice,
  manual,
  speech,
  onChange,
}: {
  name: string;
  choice: Choice;
  /** The person is writing their own respelling, so start with the fields open. */
  manual: boolean;
  speech: Speech;
  onChange: (choice: Choice) => void;
}) {
  const [editing, setEditing] = useState(manual);
  const [copy, setCopy] = useState<{ text: string; ok: boolean } | null>(null);
  const [share, setShare] = useState<"shared" | "copied" | "failed" | null>(null);
  const box = useRef<HTMLTextAreaElement>(null);

  const spoken = toSpeech(choice.display);
  const ready = /\p{L}/u.test(spoken);
  const prompt = buildPrompt({ name, display: choice.display, note: choice.note });
  // An edit after copying makes the earlier result out of date.
  const copied = copy?.text === prompt && copy.ok;
  const blocked = copy !== null && !copy.ok;

  useEffect(() => {
    if (!blocked) return;
    box.current?.focus();
    box.current?.select();
  }, [blocked]);

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <StepHeading>{manual ? `How do you say ${name}?` : `This is how ${name} sounds`}</StepHeading>
        {ready && (
          <p>
            <Respelling text={choice.display} size="hero" playing={speech.playing === "choice"} />
          </p>
        )}
        {ready && !editing && choice.note && <p className="text-lg">{choice.note}</p>}
        {editing && (
          <div className="space-y-4">
            <Field
              id="display"
              label="Write it how it sounds"
              help="Put hyphens between the parts and capitals on the loudest part, like uh-NUN-dhoo."
              maxLength={LIMITS.display}
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={choice.display}
              onChange={(event) => onChange(editDisplay(choice, event.target.value))}
            />
            <Field
              id="note"
              label="Note on tricky sounds (optional)"
              placeholder="dh is the soft th in ‘this’"
              maxLength={LIMITS.note}
              autoComplete="off"
              value={choice.note}
              onChange={(event) =>
                onChange({ ...choice, note: event.target.value, noteIsSuggested: false })
              }
            />
          </div>
        )}
        {ready && (
          <>
            <div className="flex flex-wrap gap-3">
              <PlayButton id="choice" text={spoken} speech={speech} label={`Play ${spoken}`} />
              {!editing && (
                <Button look="link" onClick={() => setEditing(true)}>
                  Edit
                </Button>
              )}
            </div>
            <SpeechNote speech={speech} />
          </>
        )}
      </section>

      {ready && (
        <>
          <section className="-mx-5 space-y-4 bg-highlight px-5 py-6 sm:mx-0 sm:rounded-xl">
            <h3 className="text-xl font-bold">Your prompt</h3>
            {blocked ? (
              <>
                <p id="copy-help" role="alert">
                  Copying is blocked here. Press and hold the text, choose Select all, then Copy.
                </p>
                <textarea
                  ref={box}
                  readOnly
                  aria-label="Your prompt"
                  aria-describedby="copy-help"
                  rows={9}
                  value={prompt}
                  onFocus={(event) => event.target.select()}
                  className="block w-full rounded-xl border-2 border-ink bg-surface p-4 text-base select-text"
                />
              </>
            ) : (
              <p className="rounded-xl bg-surface p-4 break-words select-text">{prompt}</p>
            )}
            <Button
              className="min-h-16 w-full text-xl"
              onClick={async () => setCopy({ text: prompt, ok: await copyText(prompt) })}
            >
              {copied ? "Copied" : blocked ? "Try copying again" : "Copy prompt"}
            </Button>
            <p role="status" className="sr-only">
              {copied ? "Prompt copied" : ""}
            </p>
          </section>

          <section className="space-y-3">
            <h3 className="text-xl font-bold">What to do next</h3>
            <ol className="list-decimal space-y-2 pl-6 marker:font-bold">
              <li>Paste the prompt into a chat with your AI assistant.</li>
              <li>
                Check that it was saved to memory. If not, add the prompt to the assistant&apos;s
                custom instructions.
              </li>
              <li>
                Start a <strong>new</strong> voice chat and ask it to say your name.
              </li>
            </ol>
            <p className="text-muted">
              Results depend on the assistant and its memory settings, so it may not work
              everywhere.
            </p>
          </section>

          <section className="space-y-3 border-t-2 border-ink pt-6">
            <p className="text-lg">Know someone whose name always gets mangled?</p>
            <Button
              look="outline"
              className="w-full"
              onClick={async () => setShare(await shareApp(APP_NAME, APP_TAGLINE))}
            >
              Share {APP_NAME}
            </Button>
            <p role="status" className="break-words">
              {share === "copied" && "Link copied"}
              {share === "failed" && `Copy this link: ${window.location.origin}`}
            </p>
          </section>
        </>
      )}
    </div>
  );
}
