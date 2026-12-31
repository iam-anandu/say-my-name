"use client";

import { useEffect, useRef, useState } from "react";
import { copyText, shareApp } from "@/lib/browser";
import { APP_NAME, APP_TAGLINE, LIMITS } from "@/lib/config";
import {
  activeVersion,
  currentPrompt,
  describeVersion,
  hasText,
  otherVersion,
  recordCopy,
  type Choice,
  type CopyHistory,
} from "@/lib/prompt";
import type { Speech } from "@/lib/speech";
import { Respelling } from "./Respelling";
import { Button, Field, PlayButton, SpeechNote, StepHeading } from "./ui";

export function PromptStep({
  name,
  choice,
  manual,
  history,
  speech,
  onChange,
  onCopied,
}: {
  name: string;
  choice: Choice;
  /** The person is writing their own respelling, so start with the fields open. */
  manual: boolean;
  history: CopyHistory;
  speech: Speech;
  onChange: (choice: Choice) => void;
  onCopied: (history: CopyHistory) => void;
}) {
  const [editing, setEditing] = useState(manual);
  const [copy, setCopy] = useState<{ prompt: string; ok: boolean } | null>(null);
  const [share, setShare] = useState<"shared" | "copied" | "failed" | null>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const editor = useRef<HTMLDivElement>(null);

  const active = activeVersion(choice);
  const other = otherVersion(active);
  const ready = hasText(choice, active);
  const hasBoth = ready && hasText(choice, other);
  const { respelling, note, stress } = describeVersion(choice, active);
  const prompt = currentPrompt(name, choice, history);
  // Switching or editing after a copy makes the earlier result out of date.
  const copied = copy?.ok === true && copy.prompt === prompt;
  const blocked = copy?.ok === false;

  // Each blocked attempt selects the prompt, ready to copy by hand.
  useEffect(() => {
    if (!copy || copy.ok) return;
    box.current?.focus();
    box.current?.select();
  }, [copy]);

  async function copyPrompt(from: Choice, history: CopyHistory) {
    const text = currentPrompt(name, from, history);
    const ok = await copyText(text);
    // A blocked copy still counts: the person is about to copy the same text by hand.
    onCopied(recordCopy(history, name, text));
    setCopy({ prompt: text, ok });
  }

  function select(version: typeof active) {
    speech.stop();
    const next = { ...choice, active: version };
    onChange(next);
    return next;
  }

  function openEditor() {
    setEditing(true);
    // Wait for the fields to appear.
    requestAnimationFrame(() => editor.current?.querySelector("input")?.focus());
  }

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <StepHeading>{manual ? `How do you say ${name}?` : `This is how ${name} sounds`}</StepHeading>
        {ready && (
          <p>
            <Respelling
              text={respelling}
              stress={stress}
              size="hero"
              playing={speech.playing === "choice"}
            />
          </p>
        )}
        {ready && !editing && note && <p className="text-lg">{note}</p>}
        {hasBoth && (
          <fieldset>
            <legend className="mb-1.5 font-bold">Spelling to use</legend>
            <div className="grid grid-cols-2 rounded-xl border-2 border-ink bg-surface p-1">
              {(["a", "b"] as const).map((version) => (
                <label
                  key={version}
                  className="flex min-h-12 cursor-pointer items-center justify-center rounded-lg text-lg font-bold has-checked:bg-ink has-checked:text-paper has-focus-visible:outline-3 has-focus-visible:outline-offset-4 has-focus-visible:outline-ink"
                >
                  <input
                    type="radio"
                    name="version"
                    className="sr-only"
                    checked={active === version}
                    onChange={() => select(version)}
                  />
                  Version {version.toUpperCase()}
                </label>
              ))}
            </div>
          </fieldset>
        )}
        {editing && (
          <div ref={editor} className="space-y-4">
            {(["a", "b"] as const).map((version) => (
              <Field
                key={version}
                id={`version-${version}`}
                label={
                  version === "a"
                    ? "Version A: how it sounds"
                    : "Version B: another spelling (optional)"
                }
                help={
                  version === "a"
                    ? "Put hyphens between the parts. Short real words can help, like a-none-dhoo."
                    : "Simple sounds, like uh-nun-dhoo. Write dh for the th in ‘this’."
                }
                maxLength={LIMITS.respelling}
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                className="lowercase"
                value={choice[version]}
                // Typing in a version also selects it, so the prompt shows what is being edited.
                onChange={(event) =>
                  onChange({ ...choice, [version]: event.target.value, active: version })
                }
              />
            ))}
            <Field
              id="note"
              label="Note on tricky sounds (optional)"
              placeholder="dh is the th in ‘this’"
              maxLength={LIMITS.note}
              autoComplete="off"
              value={note}
              onChange={(event) => onChange({ ...choice, ownNote: event.target.value })}
            />
          </div>
        )}
        {ready && (
          <>
            <div className="flex flex-wrap gap-3">
              <PlayButton id="choice" text={respelling} speech={speech}>
                {hasBoth ? `Play version ${active.toUpperCase()}` : "Play"}
              </PlayButton>
              {!editing && (
                <Button look="link" onClick={openEditor}>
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
                  rows={11}
                  value={prompt}
                  onFocus={(event) => event.target.select()}
                  className="block w-full rounded-xl border-2 border-ink bg-surface p-4 text-base select-text"
                />
              </>
            ) : (
              <p className="rounded-xl bg-surface p-4 break-words select-text">{prompt}</p>
            )}
            <Button className="min-h-16 w-full text-xl" onClick={() => copyPrompt(choice, history)}>
              {copied ? "Copied" : blocked ? "Try copying again" : "Copy prompt"}
            </Button>
            <p role="status" className="sr-only">
              {copied ? `Prompt with ${respelling} copied` : ""}
            </p>
            {copy && (
              <div className="space-y-3 border-t-2 border-ink pt-4">
                <p>
                  <strong>Test it in a new voice chat.</strong> Still wrong?{" "}
                  {hasBoth ? "Try the other version." : "Try another spelling."}
                </p>
                {hasBoth ? (
                  <Button
                    look="dark"
                    className="w-full"
                    onClick={() =>
                      // Always a replacement here, even when going back to the first version.
                      copyPrompt(select(other), history && { ...history, replaced: true })
                    }
                  >
                    Switch to version {other.toUpperCase()} and copy
                  </Button>
                ) : (
                  <Button look="dark" className="w-full" onClick={openEditor}>
                    Write another spelling
                  </Button>
                )}
              </div>
            )}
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
              Results depend on the assistant, its voice and its memory settings, so it may not
              work everywhere.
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
