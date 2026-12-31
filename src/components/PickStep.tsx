"use client";

import type { Option } from "@/lib/client";
import { LIMITS } from "@/lib/config";
import { chooseOption, describeVersion, hasText, type Version } from "@/lib/prompt";
import type { Speech } from "@/lib/speech";
import { Respelling } from "./Respelling";
import { Button, Field, PlayButton, SpeechNote, StepHeading } from "./ui";

export type Suggestions =
  | { status: "loading" }
  | { status: "failed"; busy: boolean }
  | { status: "ready"; options: Option[] };

export function PickStep({
  name,
  hint,
  suggestions,
  speech,
  onHintChange,
  onPick,
  onRetry,
  onManual,
}: {
  name: string;
  hint: string;
  suggestions: Suggestions;
  speech: Speech;
  onHintChange: (hint: string) => void;
  onPick: (option: Option, version: Version) => void;
  onRetry: () => void;
  onManual: () => void;
}) {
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
        <p className="text-muted">This usually takes a few seconds.</p>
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
          You can still get your prompt. Write your name the way it sounds, like{" "}
          <strong>uh-nun-dhoo</strong>. You can add a second spelling to try if the first one
          doesn&apos;t work.
        </p>
        <div className="space-y-2">
          <Button onClick={onManual} className="min-h-15 w-full text-xl">
            Type how it sounds
          </Button>
          <Button onClick={onRetry} look="link" className="w-full">
            Try suggestions again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <StepHeading>Which one is {name}?</StepHeading>
        <p>
          Each sound is spelled two ways, because AI voices read spellings differently. Pick
          either one. You can switch later.
        </p>
        <SpeechNote speech={speech} />
      </div>
      <ul className="border-t-2 border-ink">
        {suggestions.options.map((option, index) => {
          const choice = chooseOption(option, "a");
          const versions = (["a", "b"] as const).filter((version) => hasText(choice, version));
          return (
            <li key={index} className="border-b-2 border-ink py-5">
              <p>{option.note}</p>
              <div className="mt-3 grid grid-cols-2 gap-x-3">
                {versions.map((version) => {
                  const id = `option-${index}-${version}`;
                  const { respelling, stress } = describeVersion(choice, version);
                  const label = `Version ${version.toUpperCase()}`;
                  return (
                    // Subgrid keeps the buttons level when only one respelling wraps.
                    <div key={version} className="row-span-3 grid grid-rows-subgrid gap-y-2.5">
                      <p className="self-end">
                        <Respelling
                          text={respelling}
                          stress={stress}
                          size="half"
                          playing={speech.playing === id}
                        />
                      </p>
                      <PlayButton id={id} text={respelling} speech={speech} className="px-2!">
                        {label}
                      </PlayButton>
                      <Button
                        look="dark"
                        aria-label={`Use ${version.toUpperCase()}: ${respelling}`}
                        onClick={() => onPick(option, version)}
                      >
                        Use {version.toUpperCase()}
                      </Button>
                    </div>
                  );
                })}
              </div>
            </li>
          );
        })}
      </ul>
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
