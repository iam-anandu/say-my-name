"use client";

import { LIMITS } from "@/lib/config";
import { LANGUAGE_SUGGESTIONS } from "@/lib/voices";
import { Button, Field } from "./ui";

export type Details = { name: string; language: string; hint: string };

export function NameStep({
  details,
  onChange,
  onSubmit,
  onManual,
}: {
  details: Details;
  onChange: (details: Details) => void;
  onSubmit: () => void;
  onManual: () => void;
}) {
  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        // The second button in this form skips the suggestions.
        const button = (event.nativeEvent as SubmitEvent).submitter;
        if (button?.getAttribute("value") === "manual") onManual();
        else onSubmit();
      }}
    >
      <Field
        id="name"
        label="Your name"
        required
        maxLength={LIMITS.name}
        // At least one character that is not a space, digit or common punctuation.
        pattern=".*[^\s\d.,_'\-].*"
        title="Enter your name using letters"
        autoComplete="name"
        autoCapitalize="words"
        spellCheck={false}
        enterKeyHint="go"
        className="min-h-16 text-2xl font-bold"
        value={details.name}
        onChange={(event) => onChange({ ...details, name: event.target.value })}
      />
      <Field
        id="language"
        label="Language or region (optional)"
        placeholder="Malayalam, Kerala, Irish…"
        maxLength={LIMITS.language}
        list="languages"
        autoComplete="off"
        value={details.language}
        onChange={(event) => onChange({ ...details, language: event.target.value })}
      />
      <datalist id="languages">
        {LANGUAGE_SUGGESTIONS.map((language) => (
          <option key={language} value={language} />
        ))}
      </datalist>
      <Field
        id="hint"
        label="Sounds like (optional)"
        placeholder="th as in ‘this’, not ‘thin’"
        maxLength={LIMITS.hint}
        autoComplete="off"
        value={details.hint}
        onChange={(event) => onChange({ ...details, hint: event.target.value })}
      />
      <div className="space-y-2">
        <Button type="submit" className="min-h-15 w-full text-xl">
          Show me pronunciations
        </Button>
        <Button type="submit" value="manual" look="link" className="w-full">
          I&apos;ll type it myself
        </Button>
      </div>
      <p className="text-muted">
        Your name is sent to an AI service to generate the options. This app does not store it.
      </p>
    </form>
  );
}
