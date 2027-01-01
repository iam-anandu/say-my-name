"use client";

import { useRef } from "react";
import type { Option } from "@/lib/client";
import { ACTIVE_MODEL, FIRST_OPTIONS, LIMITS, MODELS } from "@/lib/config";
import { chooseOption, describeSlot, filledSlots, slotLabel } from "@/lib/prompt";
import type { Speech } from "@/lib/speech";
import { Spelling } from "./Spelling";
import { Button, Field, Ipa, PlayButton, SpeechNote, StepHeading } from "./ui";

export type Suggestions =
  | { status: "loading" }
  | { status: "failed"; busy: boolean }
  | { status: "ready"; options: Option[]; showAll?: boolean };

export function PickStep({
  name,
  hint,
  suggestions,
  speech,
  onHintChange,
  onPick,
  onShowAll,
  onRetry,
  onManual,
}: {
  name: string;
  hint: string;
  suggestions: Suggestions;
  speech: Speech;
  onHintChange: (hint: string) => void;
  onPick: (option: Option) => void;
  onShowAll: () => void;
  onRetry: () => void;
  onManual: () => void;
}) {
  const firstExtra = useRef<HTMLLIElement>(null);

  if (suggestions.status === "loading") {
    return (
      <div className="space-y-6" role="status">
        <StepHeading>Sounding out {name}…</StepHeading>
        <div className="sounding" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
        <p className="text-muted">This usually takes {MODELS[ACTIVE_MODEL].wait}.</p>
      </div>
    );
  }

  if (suggestions.status === "failed") {
    return (
      <div className="space-y-5">
        <StepHeading>
          {suggestions.busy ? "Too many tries for now" : "Suggestions aren’t loading"}
        </StepHeading>
        <p>
          You can still get your prompt. Type your name in its own script, or write it the way it
          sounds in English letters, like <strong>a-none-dhoo</strong>.
        </p>
        <div className="space-y-2">
          <Button onClick={onManual} className="min-h-15 w-full text-xl">
            Type it myself
          </Button>
          <Button onClick={onRetry} look="link" className="w-full">
            Try suggestions again
          </Button>
        </div>
      </div>
    );
  }

  const { options, showAll } = suggestions;
  const hidden = showAll ? 0 : Math.max(0, options.length - FIRST_OPTIONS);

  function showMore() {
    onShowAll();
    // The button goes away, so move keyboard and screen reader focus to the first new one.
    requestAnimationFrame(() => firstExtra.current?.focus({ preventScroll: true }));
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <StepHeading>Which one is {name}?</StepHeading>
        <p>
          Play each one, or go by the notes. The large spelling is for your AI&apos;s voice, so you
          don&apos;t need to be able to read it.
        </p>
        <SpeechNote speech={speech} />
      </div>
      <ul className="border-t-2 border-ink">
        {options.slice(0, options.length - hidden).map((option, index) => {
          const choice = chooseOption(option);
          return (
            <li
              key={index}
              ref={index === FIRST_OPTIONS ? firstExtra : undefined}
              tabIndex={index === FIRST_OPTIONS ? -1 : undefined}
              className="space-y-3 border-b-2 border-ink py-5"
            >
              {filledSlots(choice).map((slot, position) => {
                const id = `option-${index}-${slot}`;
                const { spoken, lang } = describeSlot(choice, slot);
                const main = position === 0;
                return (
                  <div key={slot}>
                    <p className={main ? "font-bold" : "text-muted"}>{slotLabel(choice, slot)}</p>
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                      <p className="min-w-0">
                        <Spelling
                          text={spoken}
                          lang={lang}
                          size={main ? "card" : "row"}
                          playing={speech.playing === id}
                        />
                      </p>
                      <PlayButton id={id} text={spoken} lang={lang} speech={speech} />
                    </div>
                  </div>
                );
              })}
              <div>
                <p>{option.note}</p>
                {option.ipa && <Ipa>{option.ipa}</Ipa>}
              </div>
              <Button
                look="dark"
                className="w-full"
                aria-label={`Use this one: ${option.respelling}`}
                onClick={() => onPick(option)}
              >
                Use this one
              </Button>
            </li>
          );
        })}
      </ul>
      {hidden > 0 && (
        <Button look="outline" className="w-full" onClick={showMore}>
          Show {hidden} more
        </Button>
      )}
      <details className="group rounded-xl border-2 border-ink">
        <summary className="flex min-h-13 cursor-pointer items-center justify-between rounded-xl px-4 text-lg font-bold">
          None of these
          <span aria-hidden="true" className="text-2xl group-open:rotate-45">
            +
          </span>
        </summary>
        <form
          className="space-y-3 px-4 pb-4"
          onSubmit={(event) => {
            event.preventDefault();
            onRetry();
          }}
        >
          <Field
            id="retry-hint"
            label="What does it sound like?"
            help="For example: starts like ‘under’, or stress the last part."
            required
            maxLength={LIMITS.hint}
            autoComplete="off"
            value={hint}
            onChange={(event) => onHintChange(event.target.value)}
          />
          <Button type="submit" className="w-full">
            Show new options
          </Button>
          <Button look="link" className="w-full" onClick={onManual}>
            I&apos;ll type it myself
          </Button>
        </form>
      </details>
    </div>
  );
}
