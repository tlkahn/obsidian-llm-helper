import { Editor, FileSystemAdapter, MarkdownFileInfo, MarkdownView, Notice, Plugin, SuggestModal } from 'obsidian';
import { Compartment } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { LLMPromptSettings, DEFAULT_SETTINGS, Selection } from './types';
import { formatPrompt } from './prompt-formatter';
import { savePrompt, getHistory } from './redis-client';
import { showQuestionBar } from './question-input-bar';
import { QuestionModal } from './question-modal';
import { HistoryModal } from './history-modal';
import { LLMPromptSettingTab } from './settings';
import { findSubtreeRange } from './subtree';

export default class LLMPromptPlugin extends Plugin {
    settings: LLMPromptSettings = DEFAULT_SETTINGS;
    private questionBarCompartment = new Compartment();

    async onload() {
        await this.loadSettings();
        this.addSettingTab(new LLMPromptSettingTab(this.app, this));
        this.registerEditorExtension(this.questionBarCompartment.of([]));

        this.addCommand({
            id: 'generate-llm-prompt',
            name: 'Generate LLM Prompt',
            editorCallback: (editor: Editor, ctx: MarkdownView | MarkdownFileInfo) =>
                this.generatePrompt(editor, ctx),
        });

        this.addCommand({
            id: 'llm-prompt-history',
            name: 'LLM Prompt History',
            editorCallback: (editor: Editor, ctx: MarkdownView | MarkdownFileInfo) =>
                this.promptHistory(editor, ctx),
        });

        this.addCommand({
            id: 'llm-prompt-recall',
            name: 'LLM Prompt Recall',
            editorCallback: (editor: Editor, ctx: MarkdownView | MarkdownFileInfo) =>
                this.promptRecall(editor, ctx),
        });

        this.addCommand({
            id: 'mark-subtree',
            name: 'Mark Subtree',
            editorCallback: (editor: Editor) => this.markSubtree(editor),
        });
    }

    async loadSettings() {
        this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
    }

    async saveSettings() {
        await this.saveData(this.settings);
    }

    private getAbsoluteFilePath(): string {
        const file = this.app.workspace.getActiveFile();
        if (!file) return 'untitled';
        const adapter = this.app.vault.adapter;
        if (adapter instanceof FileSystemAdapter) {
            return adapter.getFullPath(file.path);
        }
        return file.path;
    }

    private captureSelections(editor: Editor): Selection[] {
        const selections: Selection[] = [];
        for (const sel of editor.listSelections()) {
            const anchor = sel.anchor;
            const head = sel.head;
            const from = anchor.line < head.line || (anchor.line === head.line && anchor.ch <= head.ch) ? anchor : head;
            const to = from === anchor ? head : anchor;
            if (from.line === to.line && from.ch === to.ch) continue;
            const text = editor.getRange(from, to);
            selections.push({ startLine: from.line + 1, text });
        }
        return selections;
    }

    private getEditorView(ctx: MarkdownView | MarkdownFileInfo): EditorView | null {
        if (ctx instanceof MarkdownView) {
            const cm = (ctx.editor as any)?.cm;
            if (cm instanceof EditorView) return cm;
        }
        return null;
    }

    private async generatePrompt(
        editor: Editor,
        ctx: MarkdownView | MarkdownFileInfo,
        initialQuestion = '',
    ) {
        const filePath = this.getAbsoluteFilePath();
        const selections = this.captureSelections(editor);

        const cmView = this.getEditorView(ctx);
        let question: string | null;
        if (cmView) {
            question = await showQuestionBar(this.app, cmView, this.questionBarCompartment, initialQuestion);
        } else {
            const modal = new QuestionModal(this.app, initialQuestion);
            question = await modal.open();
        }
        if (!question) return;

        const prompt = formatPrompt(filePath, selections, question);

        await navigator.clipboard.writeText(prompt);
        new Notice('LLM prompt copied to clipboard.');

        savePrompt(question, filePath, this.settings);
    }

    private async promptHistory(editor: Editor, ctx: MarkdownView | MarkdownFileInfo) {
        const filePath = this.getAbsoluteFilePath();
        const entries = await getHistory(this.settings);
        if (entries.length === 0) {
            new Notice('No prompt history found.');
            return;
        }

        const scopeChoices = ['All prompts', 'Prompts for this file'];
        const scopeIndex = await new Promise<number>((resolve) => {
            class ScopePicker extends SuggestModal<string> {
                getSuggestions(): string[] { return scopeChoices; }
                renderSuggestion(value: string, el: HTMLElement) { el.setText(value); }
                onChooseSuggestion(item: string) { resolve(scopeChoices.indexOf(item)); }
            }
            new ScopePicker(this.app).open();
        });

        const filtered = scopeIndex === 1
            ? entries.filter(e => e.file === filePath)
            : entries;

        if (filtered.length === 0) {
            new Notice('No prompts found for this file.');
            return;
        }

        new HistoryModal(this.app, filtered, (entry) => {
            this.generatePrompt(editor, ctx, entry.question);
        }).open();
    }

    private markSubtree(editor: Editor) {
        const file = this.app.workspace.getActiveFile();
        if (!file) return;

        const cache = this.app.metadataCache.getFileCache(file);
        const headings = (cache?.headings ?? []).map(h => ({
            level: h.level,
            line: h.position.start.line,
        }));

        const range = findSubtreeRange(headings, editor.getCursor().line, editor.lastLine());
        if (!range) return;

        editor.setSelection(
            { line: range.startLine, ch: 0 },
            { line: range.endLine, ch: editor.getLine(range.endLine).length },
        );
    }

    private async promptRecall(editor: Editor, ctx: MarkdownView | MarkdownFileInfo) {
        const entries = await getHistory(this.settings);
        if (entries.length === 0) {
            new Notice('No prompt history found.');
            return;
        }

        new HistoryModal(this.app, entries, (entry) => {
            this.generatePrompt(editor, ctx, entry.question);
        }).open();
    }
}
