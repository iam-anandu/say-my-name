import { describe, expect, it } from "vitest";
import { optionsSchema, requestSchema } from "@/lib/schema";
import { goodOptions } from "./fixtures";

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
  const valid = (options: unknown) => optionsSchema.safeParse({ options }).success;
  const withFirst = (change: object) => [{ ...goodOptions[0], ...change }, ...goodOptions.slice(1)];

  it("accepts four good options and lowercases both respellings", () => {
    const parsed = optionsSchema.parse({
      options: withFirst({ wordBased: "a-NONE-dhoo", syllableBased: "Uh-NUN-dhoo" }),
    });
    expect(parsed.options).toEqual(goodOptions);
  });

  it("requires exactly four, each with both respellings", () => {
    expect(valid(goodOptions.slice(0, 3))).toBe(false);
    expect(valid([...goodOptions, { ...goodOptions[0], syllableBased: "zed" }])).toBe(false);
    expect(valid(withFirst({ syllableBased: undefined }))).toBe(false);
    expect(valid(withFirst({ wordBased: "" }))).toBe(false);
  });

  it("rejects IPA in any field", () => {
    expect(valid(withFirst({ wordBased: "əˈnʌn-ðuː" }))).toBe(false);
    expect(valid(withFirst({ syllableBased: "əˈnʌn-ðuː" }))).toBe(false);
    expect(valid(withFirst({ note: "starts with ə" }))).toBe(false);
    expect(valid(withFirst({ note: "said /anandu/" }))).toBe(false);
  });

  it("rejects options that differ only in hyphens, but allows a moved stress", () => {
    expect(valid(withFirst({ syllableBased: "uhnun-doo", stress: 2 }))).toBe(false);
    expect(valid(withFirst({ stress: 3 }))).toBe(true);
  });

  it("drops an impossible stress number instead of failing", () => {
    expect(optionsSchema.parse({ options: withFirst({ stress: 9 }) }).options[0].stress).toBeNull();
  });
});
