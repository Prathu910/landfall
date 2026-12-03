"use client";

import { createContext, useContext, type ReactNode } from "react";
import { trackOnce } from "../analytics/track";

export type GuideToolId = "path_picker" | "quick_check" | "cost_estimator";

const GuideToolContext = createContext<GuideToolId | null>(null);

/**
 * Names the guide tool its controls belong to, so the shared controls
 * (occupation, situation) count a first use for the right tool.
 */
export function GuideTool({
  tool,
  children,
}: {
  tool: GuideToolId;
  children: ReactNode;
}) {
  return (
    <GuideToolContext.Provider value={tool}>
      {children}
    </GuideToolContext.Provider>
  );
}

/** Marks the surrounding tool used: sent once per tool per page load. */
export function useGuideToolUsed(): () => void {
  const tool = useContext(GuideToolContext);
  return () => {
    if (tool) trackOnce("guide_tool_used", { tool });
  };
}
