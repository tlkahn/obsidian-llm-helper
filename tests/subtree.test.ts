import { describe, it, expect } from 'vitest';
import { findSubtreeRange, Heading } from '../src/subtree';

describe('findSubtreeRange', () => {
    it('selects from the only heading to end of document', () => {
        const headings: Heading[] = [
            { level: 1, line: 0 },
        ];
        const result = findSubtreeRange(headings, 0, 10);
        expect(result).toEqual({ startLine: 0, endLine: 10 });
    });

    it('selects subtree when cursor is in the body below a heading', () => {
        const headings: Heading[] = [
            { level: 2, line: 3 },
        ];
        const result = findSubtreeRange(headings, 5, 10);
        expect(result).toEqual({ startLine: 3, endLine: 10 });
    });

    it('stops at a same-level sibling heading', () => {
        const headings: Heading[] = [
            { level: 2, line: 0 },
            { level: 2, line: 5 },
        ];
        const result = findSubtreeRange(headings, 0, 10);
        expect(result).toEqual({ startLine: 0, endLine: 4 });
    });

    it('stops at a higher-level (parent) heading', () => {
        const headings: Heading[] = [
            { level: 3, line: 2 },
            { level: 1, line: 8 },
        ];
        const result = findSubtreeRange(headings, 2, 15);
        expect(result).toEqual({ startLine: 2, endLine: 7 });
    });

    it('includes child headings within the subtree', () => {
        const headings: Heading[] = [
            { level: 2, line: 0 },
            { level: 3, line: 3 },
            { level: 4, line: 6 },
            { level: 2, line: 10 },
        ];
        const result = findSubtreeRange(headings, 0, 15);
        expect(result).toEqual({ startLine: 0, endLine: 9 });
    });

    it('returns null when cursor is before any heading', () => {
        const headings: Heading[] = [
            { level: 1, line: 5 },
        ];
        const result = findSubtreeRange(headings, 2, 10);
        expect(result).toBeNull();
    });

    it('returns null when there are no headings', () => {
        const result = findSubtreeRange([], 3, 10);
        expect(result).toBeNull();
    });

    it('selects a mid-document subtree with nested children', () => {
        // Simulates:
        // 0: # Title
        // 3: ## Chapter 1
        // 6: ### Section 1.1
        // 9: ### Section 1.2
        // 12: ## Chapter 2
        // 15: ### Section 2.1
        const headings: Heading[] = [
            { level: 1, line: 0 },
            { level: 2, line: 3 },
            { level: 3, line: 6 },
            { level: 3, line: 9 },
            { level: 2, line: 12 },
            { level: 3, line: 15 },
        ];
        // Cursor on "## Chapter 1" — should select lines 3-11
        const result = findSubtreeRange(headings, 3, 20);
        expect(result).toEqual({ startLine: 3, endLine: 11 });
    });

    it('selects a leaf heading with no children', () => {
        const headings: Heading[] = [
            { level: 2, line: 0 },
            { level: 3, line: 3 },
            { level: 3, line: 6 },
        ];
        // Cursor on first ### — should select lines 3-5
        const result = findSubtreeRange(headings, 4, 10);
        expect(result).toEqual({ startLine: 3, endLine: 5 });
    });
});
