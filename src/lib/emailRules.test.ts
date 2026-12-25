import { describe, it, expect } from "vitest";
import { validateEmail } from "./emailRules";

describe("validateEmail", () => {
  it("rejects incomplete emails", () => { expect(validateEmail("tham").valid).toBe(false); });
  it("accepts private, company and university domains", () => {
    for (const email of ["support@nooralfurqan.app", "student@university.edu", "a@randomxyz.com"]) expect(validateEmail(email).valid).toBe(true);
  });
  it("accepts gmail and yahoo", () => {
    expect(validateEmail("a@gmail.com").valid).toBe(true);
    expect(validateEmail("A@Yahoo.com ").valid).toBe(true);
  });
});
