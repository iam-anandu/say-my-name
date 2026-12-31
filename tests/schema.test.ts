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

  it("accepts four good options and derives lowercase speech", () => {
    expect(optionsSchema.parse({ options: goodOptions }).options[0]).toEqual({
      ...goodOptions[0],
      speech: "uh-nun-thoo",
    });
  });

  it("requires exactly four", () => {
    expect(valid(goodOptions.slice(0, 3))).toBe(false);
    expect(valid([...goodOptions, { display: "ZED", note: "x" }])).toBe(false);
  });

  it("rejects IPA in either field", () => {
    expect(valid(withFirst({ display: "əˈnʌn-ðuː" }))).toBe(false);
    expect(valid(withFirst({ note: "starts with ə" }))).toBe(false);
    expect(valid(withFirst({ note: "said /anandu/" }))).toBe(false);
  });

  it("rejects options that differ only in hyphens, but allows a moved stress", () => {
    expect(valid(withFirst({ display: goodOptions[1].display.replace("-", "") }))).toBe(false);
    expect(valid(withFirst({ display: "UH-nun-doo" }))).toBe(true);
  });
});
