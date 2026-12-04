/** Plain meanings for the words the free result's reason lines use (voice: explain once, on first use). */
export const CUTOFF_NOTE =
  "A cut-off is the lowest score invited for the occupation in a 189 round.";
export const EOI_NOTE =
  "An EOI is an Expression of Interest lodged in SkillSelect.";

/** The notes the reasons need, each once, in reading order. */
export function resultNotes(reasons: (string | null)[]): string[] {
  const text = reasons.filter((r) => r !== null).join(" ");
  const notes: string[] = [];
  if (/cut-off/.test(text)) notes.push(CUTOFF_NOTE);
  if (/\bEOIs?\b/.test(text)) notes.push(EOI_NOTE);
  return notes;
}
