export interface Heading {
    level: number;
    line: number;
}

export interface SubtreeRange {
    startLine: number;
    endLine: number;
}

export function findSubtreeRange(
    headings: Heading[],
    cursorLine: number,
    lastLine: number,
): SubtreeRange | null {
    // Find the heading at or before cursor (reverse scan)
    let idx = -1;
    for (let i = headings.length - 1; i >= 0; i--) {
        if (headings[i].line <= cursorLine) {
            idx = i;
            break;
        }
    }
    if (idx === -1) return null;

    const startLine = headings[idx].line;
    const level = headings[idx].level;

    // Find end of subtree: next heading with level <= current
    let endLine = lastLine;
    for (let i = idx + 1; i < headings.length; i++) {
        if (headings[i].level <= level) {
            endLine = headings[i].line - 1;
            break;
        }
    }

    return { startLine, endLine };
}
