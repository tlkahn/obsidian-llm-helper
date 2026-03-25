import { Selection } from './types';

const ELLIPSIS_JOIN = '\n\n...\n\n';

export function formatPrompt(filePath: string, selections: Selection[], question: string): string {
    if (selections.length === 0) {
        return `within the context of "${filePath}"\n\n---\n\n${question}`;
    }

    // Determine max line number across all selections for padding width
    const maxLine = Math.max(
        ...selections.map(s => s.startLine + s.text.split('\n').length - 1)
    );
    const width = String(maxLine).length;

    const numberedParts = selections.map(sel => {
        const lines = sel.text.split('\n');
        return lines.map((line, i) => {
            const lineNum = String(sel.startLine + i).padStart(width);
            return `${lineNum} | ${line}`;
        }).join('\n');
    });

    const markedText = numberedParts.join(ELLIPSIS_JOIN);

    return (
        `within the context of "${filePath}"\n\n` +
        `given the code: \n\n` +
        `\`\`\`\n${markedText}\n\`\`\`\n\n` +
        `---\n\n${question}`
    );
}
