import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ReportButton } from "./report-button";

describe("ReportButton", () => {
  it("is named by its visible label and points to the line under it", () => {
    const html = renderToStaticMarkup(
      <ReportButton label="Get my full report" describedBy="next-step" />,
    );
    expect(html).toContain(">Get my full report<");
    expect(html).toContain('aria-describedby="next-step"');
    expect(html).toContain('type="button"');
    expect(html).not.toContain("aria-label");
    expect(html).not.toContain("aria-busy");
  });

  it("marks a busy button busy and disabled", () => {
    const html = renderToStaticMarkup(
      <ReportButton label="Pay ₹699" type="submit" busy />,
    );
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain("disabled");
    expect(html).toContain('type="submit"');
  });
});
