import { describe, expect, it } from "vitest";
import { toCsv } from "@/lib/export/csv";

const BOM = "﻿";

describe("toCsv", () => {
  it("starts with a BOM, then headers and CRLF-separated rows", () => {
    expect(toCsv(["a", "b"], [[1, "x"]])).toBe(`${BOM}a,b\r\n1,x\r\n`);
  });

  it("quotes cells with commas, quotes or line breaks", () => {
    expect(toCsv(["n"], [["a,b"], ['di "hola"'], ["l1\nl2"]])).toBe(
      `${BOM}n\r\n"a,b"\r\n"di ""hola"""\r\n"l1\nl2"\r\n`,
    );
  });

  it("leaves null and undefined cells empty", () => {
    expect(toCsv(["a", "b", "c"], [[null, undefined, 0]])).toBe(
      `${BOM}a,b,c\r\n,,0\r\n`,
    );
  });

  it("prefixes text that a spreadsheet would run as a formula", () => {
    expect(toCsv(["n"], [["=1+1"], ["+5"], ["-x"], ["@SUM"]])).toBe(
      `${BOM}n\r\n'=1+1\r\n'+5\r\n'-x\r\n'@SUM\r\n`,
    );
    expect(toCsv(["n"], [["\t=1"]])).toBe(`${BOM}n\r\n'\t=1\r\n`);
    expect(toCsv(["n"], [["\r=1"]])).toBe(`${BOM}n\r\n"'\r=1"\r\n`);
  });

  it("does not touch negative numbers", () => {
    expect(toCsv(["n"], [[-2.5]])).toBe(`${BOM}n\r\n-2.5\r\n`);
  });
});
