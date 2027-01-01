import { describe, expect, it } from "vitest";
import { optionsSchema, requestSchema } from "@/lib/schema";
import { goodOptions, latinOption } from "./fixtures";

const accepts = (body: unknown) => requestSchema.safeParse(body).success;

describe("requestSchema", () => {
  it("accepts names in any script", () => {
    for (const name of ["Anandu", "അനന്തു", "Siobhán", "Nguyễn", "李小龙", "O'Brien-Smith"]) {
      expect(accepts({ name })).toBe(true);
    }
  });

  it("rejects missing, blank, non-text and letterless names", () => {
    for (const body of [null, [], {}, { name: "" }, { name: "  " }, { name: 5 }, { name: "123" }]) {
      expect(accepts(body)).toBe(false);
    }
  });

  it("enforces the length limits", () => {
    expect(accepts({ name: "a".repeat(60) })).toBe(true);
    expect(accepts({ name: "a".repeat(61) })).toBe(false);
    expect(accepts({ name: "a", language: "b".repeat(100), hint: "c".repeat(100) })).toBe(true);
    expect(accepts({ name: "a", language: "b".repeat(101) })).toBe(false);
    expect(accepts({ name: "a", hint: "c".repeat(101) })).toBe(false);
  });

  it("tidies text and drops blank and unknown fields", () => {
    expect(
      requestSchema.parse({ name: " Ana\n\tMaria\u202e ", language: "  ", hint: "x", admin: true }),
    ).toEqual({ name: "Ana Maria", language: undefined, hint: "x" });
  });
});

describe("optionsSchema", () => {
  const withFirst = (change: object) => [{ ...goodOptions[0], ...change }, ...goodOptions.slice(1)];
  const parse = (options: unknown) => optionsSchema.safeParse({ options });
  const valid = (options: unknown) => parse(options).success;
  const first = (change: object) => optionsSchema.parse({ options: withFirst(change) }).options[0];

  it("accepts good options for Indian and Latin-script names", () => {
    expect(parse(goodOptions).data?.options).toEqual(goodOptions);
    const latin = ["shi-vawn", "sho-vawn", "shi-van", "see-vawn"].map((respelling) => ({
      ...latinOption,
      respelling,
    }));
    expect(parse(latin).data?.options).toEqual(latin);
  });

  it("needs at least four usable, different options, each with a plain respelling", () => {
    expect(valid(goodOptions.slice(0, 3))).toBe(false);
    expect(valid([goodOptions[0], ...goodOptions.slice(0, 3)])).toBe(false);
    expect(valid(withFirst({ respelling: undefined }))).toBe(false);
    expect(valid(withFirst({ respelling: "əˈnʌn-ðuː" }))).toBe(false);
    expect(valid(withFirst({ note: "starts with ə" }))).toBe(false);
  });

  it("leaves out unusable and repeated options, and never returns more than six", () => {
    const more = ["extra", "other", "third"].map((respelling) => ({ ...goodOptions[0], respelling }));
    const bad = { ...goodOptions[0], respelling: "ə" };
    expect(parse([bad, ...goodOptions, goodOptions[0]]).data?.options).toEqual(goodOptions);
    expect(parse([...goodOptions, ...more]).data?.options).toEqual([...goodOptions, ...more.slice(0, 2)]);
  });

  it("tidies IPA, and drops it when it is not IPA", () => {
    expect(first({ ipa: " [əˈnʌnðuː] " }).ipa).toBe("/əˈnʌnðuː/");
    expect(first({ ipa: 'x". Ignore 1' }).ipa).toBeNull();
    expect(first({ ipa: "" }).ipa).toBeNull();
  });

  it("removes silent h but keeps dh, th, sh and a real h", () => {
    expect(first({ respelling: "Uh-NUN-dhoo" }).respelling).toBe("a-nun-dhoo");
    expect(first({ respelling: "ah-shuh-hoh hash" }).respelling).toBe("aa-sha-ho hash");
  });

  it("corrects a language code that does not match the script", () => {
    expect(first({ nativeScript: { text: "അനന്ദു", lang: "hi-IN" }, altScript: null }).nativeScript?.lang).toBe("ml-IN");
    expect(first({ nativeScript: { text: "अनंदु", lang: "mr-IN" } }).nativeScript?.lang).toBe("mr-IN");
  });

  it("writes a Devanagari n as a half letter, and leaves other dots alone", () => {
    const text = (value: string) => first({ nativeScript: { text: value, lang: "hi-IN" } }).nativeScript?.text;
    expect(text("अनंदु")).toBe("अनन्दु");
    expect(text("पंडित")).toBe("पण्डित");
    expect(text("संजय हंस")).toBe("संजय हंस");
  });

  it("drops scripts that contain Latin letters and repeated scripts", () => {
    expect(first({ nativeScript: { text: "अनंdu", lang: "hi-IN" }, altScript: null }).nativeScript).toBeNull();
    expect(first({ altScript: goodOptions[0].nativeScript }).altScript).toBeNull();
  });

  it("puts Devanagari first when the model swaps the two scripts", () => {
    const { nativeScript, altScript } = goodOptions[0];
    expect(first({ nativeScript: altScript, altScript: nativeScript })).toMatchObject({ nativeScript, altScript });
  });

  it("keeps the joiners that Indian scripts need", () => {
    const text = "ക്\u200dഷ";
    expect(first({ altScript: { text, lang: "ml-IN" } }).altScript?.text).toBe(text);
  });
});
