// @kliv-spec-derived — from user intent: "real adhar pan verification system banao… real working ho"
import { describe, it, expect } from "vitest";
import { aadhaarInstant, panInstant, verhoeffCheckDigit, verhoeffOk } from "./kycValidate";

describe("Aadhaar instant check — real UIDAI format rules", () => {
  it("UIDAI ka apna sample number (9999 4152 2289) format-valid hota hai", () => {
    const r = aadhaarInstant("999941522289");
    expect(r.ok).toBe(true);
    expect(r.masked).toBe("XXXX XXXX 2289");
  });

  it("UIDAI sample standard Verhoeff pass NAHI karta — isliye checksum sirf warning hai (asli verify OTP se)", () => {
    expect(aadhaarInstant("999941522289").checksumOk).toBe(false);
  });

  it("check digit generate karke jodne par checksum pass hota hai (round-trip)", () => {
    for (const prefix of ["236", "99994152228", "12345678901"]) {
      const num = prefix + verhoeffCheckDigit(prefix);
      expect(verhoeffOk(num)).toBe(true);
    }
  });

  it("check digit badalne par checksum fail hota hai (typo pakda jata hai)", () => {
    for (const prefix of ["236", "99994152228", "12345678901"]) {
      const cd = verhoeffCheckDigit(prefix);
      const bad = prefix + String((Number(cd) + 1) % 10);
      expect(verhoeffOk(bad)).toBe(false);
    }
  });

  it("0 ya 1 se start hona invalid hai", () => {
    expect(aadhaarInstant("099941522289").ok).toBe(false);
    expect(aadhaarInstant("199941522289").ok).toBe(false);
  });

  it("saare digits same invalid", () => {
    expect(aadhaarInstant("555555555555").ok).toBe(false);
  });

  it("12 se kam digits invalid", () => {
    expect(aadhaarInstant("99994152228").ok).toBe(false);
    expect(aadhaarInstant("9999415222").reason).toContain("12 digit");
  });

  it("spaces/dashes ke saath bhi number padha jata hai", () => {
    expect(aadhaarInstant("9999 4152 2289").ok).toBe(true);
  });
});

describe("PAN instant check — real Income-Tax rules", () => {
  it("ABCDE1234F invalid hai (4th letter 'D' koi holder-type nahi)", () => {
    expect(panInstant("ABCDE1234F").ok).toBe(false);
  });

  it("ABCPD1234F valid hai aur holder 'Person' decode hota hai", () => {
    const r = panInstant("ABCPD1234F");
    expect(r.ok).toBe(true);
    expect(r.holder).toContain("Person");
  });

  it("lowercase PAN normalize karke valid hota hai", () => {
    expect(panInstant("abcpd1234f").ok).toBe(true);
  });

  it("4th letter Z koi holder-type nahi", () => {
    expect(panInstant("ABCZD1234F").ok).toBe(false);
  });

  it("galat length/format reject hota hai", () => {
    expect(panInstant("ABCPD1234").ok).toBe(false);
    expect(panInstant("12CPD1234F").ok).toBe(false);
  });
});