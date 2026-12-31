import { expect, it } from "vitest";
import { languageCode, pickScriptVoice, pickVoice } from "@/lib/voices";

const voice = (lang: string, isDefault = false) => ({ lang, default: isDefault });

it("recognises languages and regions as whole words", () => {
  expect(languageCode("Malayalam")).toBe("ml");
  expect(languageCode("Kerala, India")).toBe("ml");
  expect(languageCode("Indiana")).toBeNull();
  expect(languageCode("")).toBeNull();
});

it("prefers the chosen language, then Indian English, then any English", () => {
  const voices = [voice("en-US", true), voice("en_IN"), voice("ml-IN"), voice("fr-FR")];
  expect(pickVoice(voices, "Malayalam")?.lang).toBe("ml-IN");
  expect(pickVoice(voices, "Tamil")?.lang).toBe("en_IN");
  expect(pickVoice([voice("en-GB"), voice("en-US", true)], "")?.lang).toBe("en-US");
  expect(pickVoice([voice("fr-FR")], "")).toBeUndefined();
});

it("plays native script only with a voice for that language", () => {
  const voices = [voice("en-IN", true), voice("hi_IN"), voice("ar-EG")];
  expect(pickScriptVoice(voices, "hi-IN")?.lang).toBe("hi_IN");
  expect(pickScriptVoice(voices, "ar-SA")?.lang).toBe("ar-EG");
  expect(pickScriptVoice(voices, "ml-IN")).toBeUndefined();
  expect(pickScriptVoice([], "hi-IN")).toBeUndefined();
});
