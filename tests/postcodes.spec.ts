import { expect, test } from "@playwright/test";
import { areaOf, normalisePostcode, POSTCODE_AREAS, routeText, TOWNS } from "../src/lib/postcodes";

test("all 121 UK postcode areas on the map have a town", () => {
  expect(new Set(POSTCODE_AREAS.map((area) => area.code)).size).toBe(121);
  for (const { code, lat, lon } of POSTCODE_AREAS) {
    expect(TOWNS[code], code).toBeTruthy();
    expect(areaOf(`${code}1`)?.code).toBe(code);
    expect(lat).toBeGreaterThan(49.8);
    expect(lat).toBeLessThan(60.9);
    expect(lon).toBeGreaterThan(-8.2);
    expect(lon).toBeLessThan(1.8);
  }
});

test("postcodes are read however people type them", () => {
  expect(normalisePostcode("m11ae")).toBe("M1 1AE");
  expect(normalisePostcode(" ec1a 1bb ")).toBe("EC1A 1BB");
  expect(normalisePostcode("ST4-3LL")).toBe("ST4 3LL");
  for (const wrong of ["", "M1", "hello", "XX1 1AA", "12345", "M1 1A"]) expect(normalisePostcode(wrong)).toBeNull();
});

test("a route needs two real postcodes", () => {
  expect(routeText("M1 1AE", "EH1 1BB")).toBe("Manchester to Edinburgh");
  expect(routeText("M1", "")).toBeNull();
  expect(routeText("ST1 1AA", "ST4 3LL")).toBe("Within Stoke-on-Trent");
});
