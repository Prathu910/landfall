import { describe, expect, it } from "vitest";
import { stateRuleData } from "../../components/data/state-rule-data";
import { BANNED_COPY } from "../report/copy";
import { samplePayload } from "./load-showcase";
import {
  cutoffCrop,
  firstSentence,
  heroCrop,
  labelsDiffer,
  lossCrop,
  queueCrop,
  sampleLabel,
  stateCrop,
} from "./showcase";

const rahul = samplePayload("notinv", stateRuleData);
const priya = samplePayload("middle", stateRuleData);

describe("sampleLabel", () => {
  it("names the data month of the frozen sample", () => {
    expect(sampleLabel("2026-10")).toBe(
      "Sample report · fictional profile, real Oct 2026 SkillSelect data",
    );
  });
});

describe("firstSentence", () => {
  it("keeps only the first sentence", () => {
    expect(firstSentence("One thing. Then another.")).toBe("One thing.");
  });

  it("keeps a text with one sentence whole", () => {
    expect(firstSentence("Only this")).toBe("Only this");
  });
});

describe("heroCrop", () => {
  const hero = heroCrop(rahul);

  it("takes the report's opening: title, who line and headline", () => {
    expect(hero.title).toBe("Rahul's report.");
    expect(hero.who).toBe(rahul.view.whoDetail);
    expect(hero.headline).toBe(rahul.view.headline.h1);
    expect(hero.fact).toBe(firstSentence(rahul.view.headline.fact));
  });

  it("shows one result for each of the three visas", () => {
    expect(hero.visas.map((card) => card.visa)).toEqual(["189", "190", "491"]);
  });

  it("uses an example whose visas have different results", () => {
    expect(labelsDiffer(hero.visas)).toBe(true);
  });
});

describe("labelsDiffer", () => {
  it("is false when every visa has the same result", () => {
    expect(labelsDiffer(heroCrop(priya).visas)).toBe(false);
  });
});

describe("queueCrop", () => {
  it("counts the EOIs above and tied with the sample's points", () => {
    const crop = queueCrop(priya);
    expect(crop?.data).toBe(priya.view.queue);
    expect(crop?.sentence).toBe(
      "107–126 Registered Nurses nec EOIs score above 70 points, and 1,841 are tied at 70.",
    );
  });

  it("is null when the report has no queue", () => {
    const view = { ...priya.view, queue: null };
    expect(queueCrop({ ...priya, view })).toBeNull();
  });
});

describe("cutoffCrop", () => {
  it("says in how many of the rounds shown the points met the cut-off", () => {
    const crop = cutoffCrop(priya);
    expect(crop?.data).toBe(priya.view.cutoffs);
    expect(crop?.sentence).toBe(
      "70 points met the 189 cut-off in 2 of the 6 rounds shown.",
    );
  });

  it("is null without cut-offs", () => {
    const view = { ...priya.view, cutoffs: null };
    expect(cutoffCrop({ ...priya, view })).toBeNull();
  });
});

describe("lossCrop", () => {
  const losses = lossCrop(priya, 2);

  it("lists the first dated losses with the report's own titles", () => {
    expect(losses.map((loss) => loss.title)).toEqual([
      "Your 33rd birthday, 14 Mar 2027: −5",
      "English test expires, 2 Feb 2028",
    ]);
  });

  it("shows the points change only for a points loss", () => {
    expect(losses[0].change).toBe("70 → 65 points");
    expect(losses[1].change).toBeNull();
  });
});

describe("stateCrop", () => {
  const crop = stateCrop(priya, "190", 4);

  it("uses the nominated points for that visa", () => {
    expect(crop.points).toBe(75);
  });

  it("lists states with published evidence, in the report's order", () => {
    expect(crop.rows.map((row) => row.state)).toEqual([
      "New South Wales",
      "Queensland",
      "Victoria",
      "Western Australia",
    ]);
    expect(crop.rows[2]).toEqual({
      state: "Victoria",
      headline: "At least 36 invited",
      detail: "at 75 points or below (as at Oct 2026)",
    });
  });

  it("says what the nominated points mean in one sentence", () => {
    expect(crop.sentence).toBe(
      "With a 190 nomination, Priya has 75 points. The report shows what each state invited at or below that score, and checks the state rules we’ve verified.",
    );
  });

  it("says how many more states the report covers", () => {
    expect(crop.more).toBe(4);
  });
});

describe("showcase copy", () => {
  it("uses none of the homepage's banned words", () => {
    const texts = [
      queueCrop(priya)?.sentence,
      cutoffCrop(priya)?.sentence,
      stateCrop(priya, "190", 4).sentence,
      sampleLabel("2026-10"),
    ];
    for (const text of texts) expect(text).not.toMatch(BANNED_COPY);
  });
});
