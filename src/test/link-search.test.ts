import { describe, expect, it } from "vitest";
import { ayahPath, searchFromQuery, unquoteParam } from "@/lib/linkSearch";
import { parseQuranReference, validQuranReference } from "@/lib/quranReferenceRules";

describe("in-app ayah links", () => {
  it("keeps numeric query values as numbers so the URL stays ?ayah=114", () => {
    expect(searchFromQuery("ayah=114&city=cairo")).toEqual({ ayah: 114, city: "cairo" });
  });
  it("links an ayah by its canonical path", () => {
    expect(ayahPath(20, 114)).toBe("/surah/20/114");
  });
  it("accepts the quoted value older links produced", () => {
    const ayah = unquoteParam('"114"');
    expect(ayah).toBe("114");
    expect(validQuranReference(parseQuranReference(`20:${ayah}`))).toBe(true);
  });
});
