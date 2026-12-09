// Body text of a `## <heading>` section: everything after the heading line up to the next `## ` heading or the end
// of the text, or null when the heading is absent. `### ` sub-headings stay inside the body. The heading is matched
// literally, so a regex metacharacter in it cannot change the match. Every checker that reads a section by its
// heading uses this one function, so they cannot disagree on where a section ends.
// The routing gate treats a null return as a failure, never a skip: a renamed heading must turn the gate red.
const escapeRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const sectionBody = (text: string, heading: string): string | null => {
  const re = new RegExp(`^##\\s+${escapeRe(heading)}\\s*$`, "m");
  const after = text.split(re)[1];

  if (after === undefined) {
    return null;
  }

  const next = after.search(/^##\s+/m);

  return next === -1 ? after : after.slice(0, next);
};
