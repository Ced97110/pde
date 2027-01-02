import { describe, expect, it } from "vitest";
import { addMonths, capacityOf, countNights, parseStay, quoteStay, quoteUnit, stayQuery, todayInGuadeloupe } from "@/lib/stay";
import { euros } from "@/lib/stay-format";

const TODAY = "2027-01-01";
const good = { arrival: "2027-01-10", departure: "2027-01-17", adults: "2", children: "1" };

describe("parseStay", () => {
  it("reads a good stay, and writes it back to the same address", () => {
    const stay = parseStay(good, TODAY)!;
    expect(stay).toEqual({ arrival: "2027-01-10", departure: "2027-01-17", adults: 2, children: 1 });
    expect(parseStay(Object.fromEntries(new URLSearchParams(stayQuery(stay))), TODAY)).toEqual(stay);
  });

  it.each([
    ["a day gone by", { arrival: "2026-12-31" }],
    ["a day that does not exist", { arrival: "2027-02-30", departure: "2027-03-04" }],
    ["a departure on the day of arrival", { departure: "2027-01-10" }],
    ["a departure before the arrival", { departure: "2027-01-09" }],
    ["more than 90 nights", { departure: "2027-04-11" }],
    ["a stay past the calendar", { arrival: "2028-06-28", departure: "2028-07-02" }],
    ["no adult", { adults: "0" }],
    ["more people than beds", { adults: "9", children: "2" }],
    ["a list of values", { arrival: ["2027-01-10", "2027-01-11"] }],
    ["a missing value", { adults: undefined }],
  ])("refuses %s", (_name, change) => {
    expect(parseStay({ ...good, ...change }, TODAY)).toBeNull();
  });
});

describe("prices", () => {
  it("gives the weekly rate for a week, in each season", () => {
    expect(quoteUnit("sapotille", "2027-01-10", "2027-01-17").price).toBe(665);
    expect(quoteUnit("sapotille", "2027-06-10", "2027-06-17").price).toBe(505);
    expect(quoteUnit("carambole", "2027-09-10", "2027-09-17").price).toBe(330);
  });

  it("charges each night at its own season", () => {
    // 28, 29 and 30 April, then 1 to 4 May.
    expect(quoteUnit("sapotille", "2027-04-28", "2027-05-05").price).toBe(Math.round((3 * 665 + 4 * 505) / 7));
  });

  it("takes the long-stay discounts at 2, 3 and 4 weeks", () => {
    const percents = ["2027-01-23", "2027-01-24", "2027-01-31", "2027-02-07"].map((day) => quoteUnit("sapotille", "2027-01-10", day).discountPercent);
    expect(percents).toEqual([0, 5, 10, 15]);
    expect(quoteUnit("sapotille", "2027-01-10", "2027-01-24").price).toBe(1330 - 67);
  });

  it("lets by whole weeks only", () => {
    for (const departure of ["2027-01-12", "2027-01-13", "2027-01-16", "2027-01-18", "2027-04-11"]) {
      expect(parseStay({ ...good, departure }, TODAY)).toBeNull();
    }
    expect(parseStay({ ...good, departure: "2027-01-24" }, TODAY)).not.toBeNull();
    expect(parseStay({ ...good, departure: "2027-04-04" }, TODAY)).not.toBeNull();
  });

  it("adds the cleaning of each apartment and the tax of each adult", () => {
    const stay = parseStay(good, TODAY)!;
    const quote = quoteStay(stay, ["sapotille", "carambole"]);
    expect(quote).toMatchObject({ nights: 7, cleaning: 100, touristTax: 32.2, total: 1357.2, deposit: 678.6 });
    expect(quoteStay(stay, []).total).toBe(0);
    expect(capacityOf(["sapotille", "carambole"])).toBe(6);
  });

  it("writes the euros of each language", () => {
    expect(euros(1357.2, "fr")).toBe("1\u00a0357,20\u00a0€");
    expect(euros(1357.2, "en")).toBe("1,357.20\u00a0€");
    expect(euros(665, "fr")).toBe("665\u00a0€");
  });
});

describe("days", () => {
  it("counts nights across a year and months across December", () => {
    expect(countNights("2027-12-30", "2028-01-02")).toBe(3);
    expect(addMonths("2027-12", 1)).toBe("2028-01");
  });

  it("gives the date of Guadeloupe, four hours behind UTC", () => {
    expect(todayInGuadeloupe(new Date("2027-01-02T03:00:00Z"))).toBe("2027-01-01");
  });
});
