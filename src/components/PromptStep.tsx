"use client";

import { useEffect, useRef, useState } from "react";
import { copyText, shareApp } from "@/lib/browser";
import { APP_NAME, APP_TAGLINE, LIMITS } from "@/lib/config";
import {
  activeSlot,
  buildPrompt,
  describeSlot,
  editSpelling,
  filledSlots,
  slotLabel,
  type Choice,
  type Slot,
} from "@/lib/prompt";
import type { Speech } from "@/lib/speech";
import { scriptLanguage } from "@/lib/scripts";
import { Spelling } from "./Spelling";
import { Button, Field, Ipa, PlayButton, SpeechNote, StepHeading } from "./ui";

const slotWasOffered = ({ option }: Choice, slot: "native" | "alt") =>
  Boolean(slot === "native" ? option?.nativeScript : option?.altScript);

const FIELDS: Record<Slot, { label: string; help: string; maxLength: number }> = {
  native: {
    label: "In its own script",
    help: "For example अनन्दु. Skip this if you can’t type it.",
    maxLength: LIMITS.spelling,
  },
  alt: {
    label: "In another script",
    help: "Clear this if you don’t need it.",
    maxLength: LIMITS.spelling,
  },
  respelling: {
    label: "How it sounds in English letters",
    help: "Put hyphens between the parts, like a-none-dhoo. Write dh for the th in ‘this’.",
    maxLength: LIMITS.spelling,
  },
};

export function PromptStep({
  name,
  choice,
  manual,
  speech,
  onChange,
}: {
  name: string;
  choice: Choice;
  /** The person is writing their own spelling, so start with the fields open. */
  manual: boolean;
  speech: Speech;
  onChange: (choice: Choice) => void;
}) {
  const [editing, setEditing] = useState(manual);
  const [copy, setCopy] = useState<{ prompt: string; ok: boolean } | null>(null);
  const [share, setShare] = useState<"shared" | "copied" | "failed" | null>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const editor = useRef<HTMLDivElement>(null);

  const slots = filledSlots(choice);
  const active = activeSlot(choice);
  const { spoken, lang, ipa, note } = describeSlot(choice, active ?? "respelling");
  const promptFor = (slot: Slot) => buildPrompt({ name, ...describeSlot(choice, slot) });
  const prompt = active && promptFor(active);
  const hasBackup = active !== "respelling" && slots.includes("respelling");
  // A script field is only useful for editing if there is something in it, or nothing suggested.
  const fields = (["native", "alt", "respelling"] as const).filter(
    (slot) => slot === "respelling" || (choice.option ? slotWasOffered(choice, slot) : slot === "native"),
  );
  // Switching or editing after a copy makes the earlier result out of date.
  const copied = copy?.ok === true && copy.prompt === prompt;
  const blocked = copy?.ok === false;

  // Each blocked attempt selects the prompt, ready to copy by hand.
  useEffect(() => {
    if (!copy || copy.ok) return;
    box.current?.focus();
    box.current?.select();
  }, [copy]);

  async function copyPrompt(slot: Slot) {
    const text = promptFor(slot);
    setCopy({ prompt: text, ok: await copyText(text) });
  }

  function select(slot: Slot) {
    speech.stop();
    onChange({ ...choice, active: slot });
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
        {active && (
          <div className="space-y-2">
            <p>
              <Spelling
                text={spoken}
                lang={lang}
                size="hero"
                playing={speech.playing === "choice"}
              />
            </p>
            {!editing && note && <p className="text-lg">{note}</p>}
            {ipa && <Ipa>{ipa}</Ipa>}
          </div>
        )}
        {slots.length > 1 && (
          <fieldset className="min-w-0">
            <legend className="mb-1.5 font-bold">Spelling your AI will use</legend>
            <div className="rounded-xl border-2 border-ink bg-surface p-1">
              {slots.map((slot) => {
                const item = describeSlot(choice, slot);
                return (
                  <label
                    key={slot}
                    className="flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 has-checked:bg-ink has-checked:text-paper has-focus-visible:outline-3 has-focus-visible:outline-offset-4 has-focus-visible:outline-ink"
                  >
                    <input
                      type="radio"
                      name="spelling"
                      className="sr-only"
                      checked={active === slot}
                      onChange={() => select(slot)}
                    />
                    <span className="font-bold">{slotLabel(choice, slot)}</span>
                    <bdi lang={item.lang ?? undefined} className="min-w-0 text-right text-lg wrap-anywhere">
                      {item.spoken}
                    </bdi>
                  </label>
                );
              })}
            </div>
          </fieldset>
        )}
        {editing && (
          <div ref={editor} className="space-y-4">
            {fields.map((slot) => (
              <Field
                key={slot}
                id={`spelling-${slot}`}
                {...FIELDS[slot]}
                dir="auto"
                lang={scriptLanguage(choice[slot]) ?? undefined}
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                className={slot === "respelling" ? "lowercase" : ""}
                value={choice[slot]}
                onChange={(event) => onChange(editSpelling(choice, slot, event.target.value))}
              />
            ))}
            <Field
              id="note"
              label="Note on tricky sounds (optional)"
              placeholder="soft th as in ‘this’"
              maxLength={LIMITS.note}
              autoComplete="off"
              value={note}
              onChange={(event) => onChange({ ...choice, ownNote: event.target.value })}
            />
          </div>
        )}
        {active && (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <PlayButton id="choice" text={spoken} lang={lang} speech={speech} />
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

      {active && prompt && (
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
            {lang && (
              <p>
                Your AI may switch accent for a moment when it says your name. That&apos;s normal.
              </p>
            )}
            <Button className="min-h-16 w-full text-xl" onClick={() => copyPrompt(active)}>
              {copied ? "Copied" : blocked ? "Try copying again" : "Copy prompt"}
            </Button>
            <p role="status" className="sr-only">
              {copied ? "Prompt copied" : ""}
            </p>
            {copy && (
              <div className="space-y-3 border-t-2 border-ink pt-4">
                <p>
                  <strong>Test it in a new voice chat.</strong> Ask the AI to use your name five
                  times in one paragraph.
                </p>
                {hasBackup ? (
                  <Button
                    look="dark"
                    className="w-full"
                    onClick={() => {
                      select("respelling");
                      copyPrompt("respelling");
                    }}
                  >
                    Still wrong? Try the backup
                  </Button>
                ) : (
                  <Button look="dark" className="w-full" onClick={openEditor}>
                    Still wrong? Edit the spelling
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
                Start a <strong>new</strong> voice chat and ask it to use your name five times in one
                paragraph.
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
