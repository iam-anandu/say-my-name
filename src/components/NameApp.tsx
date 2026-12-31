"use client";

import { useEffect, useRef, useState } from "react";
import { APP_NAME } from "@/lib/config";
import { fetchOptions } from "@/lib/client";
import { chooseOption, EMPTY_CHOICE, type Choice, type CopyHistory } from "@/lib/prompt";
import { useSpeech } from "@/lib/speech";
import { cleanText } from "@/lib/text";
import { NameStep, type Details } from "./NameStep";
import { PickStep, type Suggestions } from "./PickStep";
import { PromptStep } from "./PromptStep";
import { Button } from "./ui";

type Step = "name" | "pick" | "prompt";

export function NameApp() {
  const [step, setStep] = useState<Step>("name");
  const [details, setDetails] = useState<Details>({ name: "", language: "", hint: "" });
  const [suggestions, setSuggestions] = useState<Suggestions | null>(null);
  const [choice, setChoice] = useState<Choice>(EMPTY_CHOICE);
  const [history, setHistory] = useState<CopyHistory>(null);
  const [manual, setManual] = useState(false);
  const request = useRef<AbortController | null>(null);
  const speech = useSpeech(details.language);
  const name = cleanText(details.name);

  useEffect(() => () => request.current?.abort(), []);

  function goTo(next: Step) {
    speech.stop();
    setStep(next);
  }

  async function suggest() {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setSuggestions({ status: "loading" });
    goTo("pick");
    let result: Suggestions;
    try {
      result = { status: "ready", options: await fetchOptions({ ...details, name }, controller) };
    } catch (error) {
      result = { status: "failed", busy: error instanceof Error && error.message === "busy" };
    }
    // Ignore the answer if the person has moved on or asked again.
    if (request.current === controller) setSuggestions(result);
  }

  function typeOwn() {
    setChoice(EMPTY_CHOICE);
    setManual(true);
    goTo("prompt");
  }

  function goBack() {
    if (step === "prompt" && suggestions?.status === "ready") return goTo("pick");
    request.current?.abort();
    request.current = null;
    setSuggestions(null);
    goTo("name");
  }

  const words = APP_NAME.split(" ");

  return (
    <>
      {step === "name" ? (
        <header className="pt-8 pb-7">
          <h1 className="respelling text-[3.4rem] leading-[0.9] sm:text-8xl">
            {words.slice(0, -1).join(" ")} <span className="stressed">{words.at(-1)}</span>
          </h1>
          <p className="mt-4 text-lg">
            AI voices often get names wrong. Pick how yours sounds, then copy a prompt that teaches
            it.
          </p>
        </header>
      ) : (
        <header className="flex items-center justify-between py-4">
          <Button look="link" className="-ml-5" onClick={goBack}>
            Back
          </Button>
          <h1 className="respelling text-xl">
            {words.slice(0, -1).join(" ")} <span className="stressed">{words.at(-1)}</span>
          </h1>
        </header>
      )}
      <main className="flex-1 pb-12">
        {step === "name" && (
          <NameStep
            details={details}
            onChange={setDetails}
            onSubmit={suggest}
            onManual={() => {
              setSuggestions(null);
              typeOwn();
            }}
          />
        )}
        {step === "pick" && suggestions && (
          <PickStep
            key={suggestions.status}
            name={name}
            hint={details.hint}
            suggestions={suggestions}
            speech={speech}
            onHintChange={(hint) => setDetails({ ...details, hint })}
            onPick={(option, version) => {
              setChoice(chooseOption(option, version));
              setManual(false);
              goTo("prompt");
            }}
            onRetry={suggest}
            onManual={typeOwn}
          />
        )}
        {step === "prompt" && (
          <PromptStep
            name={name}
            choice={choice}
            manual={manual}
            history={history}
            onCopied={setHistory}
            speech={speech}
            onChange={setChoice}
          />
        )}
      </main>
    </>
  );
}
