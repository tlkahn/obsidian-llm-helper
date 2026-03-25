import { describe, it, expect } from 'vitest';
import { formatPrompt } from '../src/prompt-formatter';
import { Selection } from '../src/types';

describe('formatPrompt', () => {
    const filePath = '/path/to/file.ts';

    it('formats a single selection with line numbers', () => {
        const selections: Selection[] = [
            { startLine: 1, text: 'first line\nsecond line' },
        ];
        const result = formatPrompt(filePath, selections, 'What does this do?');
        expect(result).toBe(
            'within the context of "/path/to/file.ts"\n\n' +
            'given the code: \n\n' +
            '```\n' +
            '1 | first line\n' +
            '2 | second line\n' +
            '```\n\n' +
            '---\n\n' +
            'What does this do?'
        );
    });

    it('formats multiple selections joined with ellipsis', () => {
        const selections: Selection[] = [
            { startLine: 1, text: 'first line' },
            { startLine: 10, text: 'tenth line' },
        ];
        const result = formatPrompt(filePath, selections, 'Explain');
        expect(result).toBe(
            'within the context of "/path/to/file.ts"\n\n' +
            'given the code: \n\n' +
            '```\n' +
            ' 1 | first line\n\n' +
            '...\n\n' +
            '10 | tenth line\n' +
            '```\n\n' +
            '---\n\n' +
            'Explain'
        );
    });

    it('formats with no selections (question only)', () => {
        const result = formatPrompt(filePath, [], 'What is this file?');
        expect(result).toBe(
            'within the context of "/path/to/file.ts"\n\n' +
            '---\n\n' +
            'What is this file?'
        );
    });

    it('right-justifies line numbers to width of largest line number', () => {
        const selections: Selection[] = [
            { startLine: 99, text: 'line 99\nline 100\nline 101' },
        ];
        const result = formatPrompt(filePath, selections, 'Check this');
        expect(result).toBe(
            'within the context of "/path/to/file.ts"\n\n' +
            'given the code: \n\n' +
            '```\n' +
            ' 99 | line 99\n' +
            '100 | line 100\n' +
            '101 | line 101\n' +
            '```\n\n' +
            '---\n\n' +
            'Check this'
        );
    });

    it('handles single-digit line numbers without padding', () => {
        const selections: Selection[] = [
            { startLine: 5, text: 'just one line' },
        ];
        const result = formatPrompt(filePath, selections, 'Why?');
        expect(result).toBe(
            'within the context of "/path/to/file.ts"\n\n' +
            'given the code: \n\n' +
            '```\n' +
            '5 | just one line\n' +
            '```\n\n' +
            '---\n\n' +
            'Why?'
        );
    });

    it('handles multiple multi-line selections with correct global padding', () => {
        const selections: Selection[] = [
            { startLine: 3, text: 'a\nb\nc' },
            { startLine: 98, text: 'x\ny\nz' },
        ];
        const result = formatPrompt(filePath, selections, 'Compare');
        // Max line is 100 (98 + 2), width = 3
        expect(result).toBe(
            'within the context of "/path/to/file.ts"\n\n' +
            'given the code: \n\n' +
            '```\n' +
            '  3 | a\n' +
            '  4 | b\n' +
            '  5 | c\n\n' +
            '...\n\n' +
            ' 98 | x\n' +
            ' 99 | y\n' +
            '100 | z\n' +
            '```\n\n' +
            '---\n\n' +
            'Compare'
        );
    });
});
