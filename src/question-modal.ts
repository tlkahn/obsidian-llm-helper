import { App, Modal } from 'obsidian';

export class QuestionModal extends Modal {
    private resolve: (value: string | null) => void;
    private initialText: string;

    constructor(app: App, initialText = '') {
        super(app);
        this.initialText = initialText;
        this.resolve = () => {};
    }

    open(): Promise<string | null> {
        return new Promise((resolve) => {
            this.resolve = resolve;
            super.open();
        });
    }

    onOpen() {
        const { contentEl } = this;
        contentEl.createEl('h3', { text: 'Ask a question' });

        const textarea = contentEl.createEl('textarea', {
            placeholder: 'Type your question...',
        });
        textarea.style.width = '100%';
        textarea.style.height = '150px';
        textarea.style.resize = 'vertical';
        textarea.value = this.initialText;

        textarea.addEventListener('keydown', (e: KeyboardEvent) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                this.submit(textarea.value);
            }
        });

        const buttonRow = contentEl.createDiv({ cls: 'modal-button-container' });
        const submitBtn = buttonRow.createEl('button', {
            text: 'Submit (Cmd/Ctrl+Enter)',
            cls: 'mod-cta',
        });
        submitBtn.addEventListener('click', () => this.submit(textarea.value));

        textarea.focus();
    }

    private submit(value: string) {
        const trimmed = value.trim();
        if (!trimmed) return;
        this.resolve(trimmed);
        this.close();
    }

    onClose() {
        this.resolve(null);
        this.contentEl.empty();
    }
}
