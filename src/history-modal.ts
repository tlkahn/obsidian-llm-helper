import { App, FuzzySuggestModal } from 'obsidian';
import { HistoryEntry } from './types';

export class HistoryModal extends FuzzySuggestModal<HistoryEntry> {
    private entries: HistoryEntry[];
    private onChoose: (entry: HistoryEntry) => void;

    constructor(app: App, entries: HistoryEntry[], onChoose: (entry: HistoryEntry) => void) {
        super(app);
        this.entries = entries;
        this.onChoose = onChoose;
        this.setPlaceholder('Search prompt history...');
    }

    getItems(): HistoryEntry[] {
        return this.entries;
    }

    getItemText(entry: HistoryEntry): string {
        return `${entry.question} — ${entry.file}`;
    }

    onChooseItem(entry: HistoryEntry): void {
        this.onChoose(entry);
    }
}
