// Draft markers that must never reach a shipped skill file or a populated reference. The red workspace's reference
// checker and the refactor workspace's catalog checkers all read this one list, so they flag the same phrases.
// Uppercase TODO only, so a `todos` domain word passes; a `## Sources (placeholder)` stub matches `placeholder`.
export const scaffoldPatterns: readonly RegExp[] = [/\bTODO\b/, /once it exists/i, /to be authored/i, /\bplaceholder\b/i, /\bTBD\b/];
