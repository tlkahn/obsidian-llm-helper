import { Editor, FileSystemAdapter, Notice, Plugin, SuggestModal } from 'obsidian';
import { LLMPromptSettings, DEFAULT_SETTINGS, Selection } from './types';
import { formatPrompt } from './prompt-formatter';
import { savePrompt, getHistory } from './redis-client';
import { QuestionModal } from './question-modal';
import { HistoryModal } from './history-modal';
import { LLMPromptSettingTab } from './settings';

export default class LLMPromptPlugin extends Plugin {
    settings: LLMPromptSettings = DEFAULT_SETTINGS;

    async onload() {
        await this.loadSettings();
        this.addSettingTab(new LLMPromptSettingTab(this.app, this));

        this.addCommand({
            id: 'generate-llm-prompt',
            name: 'Generate LLM Prompt',
            editorCallback: (editor: Editor) => this.generatePrompt(editor),
        });

        this.addCommand({
            id: 'llm-prompt-history',
            name: 'LLM Prompt History',
            editorCallback: (editor: Editor) => this.promptHistory(editor),
        });

        this.addCommand({
            id: 'llm-prompt-recall',
            name: 'LLM Prompt Recall',
            editorCallback: (editor: Editor) => this.promptRecall(editor),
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
            if (from.line === to.line && from.ch === to.ch) continue; // empty selection
            const text = editor.getRange(from, to);
            selections.push({ startLine: from.line + 1, text });
        }
        return selections;
    }

    private async generatePrompt(editor: Editor, initialQuestion = '') {
        const filePath = this.getAbsoluteFilePath();
        const selections = this.captureSelections(editor);

        const modal = new QuestionModal(this.app, initialQuestion);
        const question = await modal.open();
        if (!question) return;

        const prompt = formatPrompt(filePath, selections, question);

        await navigator.clipboard.writeText(prompt);
        new Notice('LLM prompt copied to clipboard.');

        savePrompt(question, filePath, this.settings);
    }

    private async promptHistory(editor: Editor) {
        const filePath = this.getAbsoluteFilePath();
        const entries = await getHistory(this.settings);
        if (entries.length === 0) {
            new Notice('No prompt history found.');
            return;
        }

        // Scope picker: all or current file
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
            this.generatePrompt(editor, entry.question);
        }).open();
    }

    private async promptRecall(editor: Editor) {
        const entries = await getHistory(this.settings);
        if (entries.length === 0) {
            new Notice('No prompt history found.');
            return;
        }

        new HistoryModal(this.app, entries, (entry) => {
            this.generatePrompt(editor, entry.question);
        }).open();
    }
}
