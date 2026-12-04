import { describe, expect, it } from "vitest";
import { CHECK_FIELDS } from "../check-fields";
import { EXAMPLES } from "../outlook/examples";
import { THEME_CHOICES } from "../brand/theme";
import { EVENTS, SAMPLE_TABS, isEventName, type EventName } from "./events";

const names = Object.keys(EVENTS) as EventName[];

describe("the analytics event catalogue", () => {
  it("names every event in snake_case", () => {
    for (const name of names) expect(name).toMatch(/^[a-z]+(_[a-z]+)*$/);
  });

  it("has no free-string property: only booleans and fixed lists", () => {
    for (const name of names) {
      for (const [prop, spec] of Object.entries(EVENTS[name])) {
        expect(["boolean", "enum", "step"], `${name}.${prop}`).toContain(
          spec.type,
        );
        if (spec.type === "boolean") continue;
        expect(spec.values.length, `${name}.${prop}`).toBeGreaterThan(0);
        expect(new Set(spec.values).size).toBe(spec.values.length);
      }
    }
  });

  it("allows numbers only for a step, from 1 to 4", () => {
    for (const name of names) {
      for (const [prop, spec] of Object.entries(EVENTS[name])) {
        if (spec.type !== "step") continue;
        expect(prop).toBe("step");
        for (const value of spec.values) expect([1, 2, 3, 4]).toContain(value);
      }
    }
  });

  it("keeps every enum value a short fixed id, never a sentence", () => {
    for (const name of names) {
      for (const spec of Object.values(EVENTS[name])) {
        if (spec.type !== "enum") continue;
        for (const value of spec.values) {
          expect(value).toMatch(/^[a-z0-9]+([_-][a-z0-9]+)*$|^[A-Z]{3}$/);
          expect(value.length).toBeLessThanOrEqual(24);
        }
      }
    }
  });

  it("has no list-valued property named like an answer", () => {
    // A boolean can't carry an answer; a list could if it held the answers.
    const banned =
      /name|dob|birth|email|points|occupation|_code|token|price|amount|message|text|url|^state$/;
    for (const name of names)
      for (const [prop, spec] of Object.entries(EVENTS[name]))
        if (spec.type !== "boolean")
          expect(prop, `${name}.${prop}`).not.toMatch(banned);
  });

  it("uses the form's field ids, the sample's tabs and the theme choices", () => {
    expect(EVENTS.check_step_invalid.field.values).toEqual(CHECK_FIELDS);
    expect(SAMPLE_TABS).toEqual(EXAMPLES.map((example) => example.id));
    expect(EVENTS.theme_changed.theme.values).toEqual(
      THEME_CHOICES.map((choice) => choice.value),
    );
  });

  it("knows its own names and nothing else", () => {
    expect(isEventName("check_started")).toBe(true);
    expect(isEventName("$autocapture")).toBe(false);
    expect(isEventName("toString")).toBe(false);
  });
});
