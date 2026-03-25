import { Compartment } from '@codemirror/state';
import { showPanel, EditorView, Panel } from '@codemirror/view';

export function showQuestionBar(
    view: EditorView,
    compartment: Compartment,
    initialText = '',
): Promise<string | null> {
    return new Promise<string | null>((resolve) => {
        let resolved = false;

        function closePanel(result: string | null) {
            if (resolved) return;
            resolved = true;
            view.dispatch({ effects: compartment.reconfigure([]) });
            resolve(result);
            view.focus();
        }

        function panelConstructor(): Panel {
            const dom = buildPanelDOM(initialText, closePanel);
            return {
                dom,
                top: false,
                mount() {
                    const textarea = dom.querySelector('textarea');
                    if (textarea) {
                        textarea.focus();
                        if (initialText) {
                            textarea.selectionStart = textarea.selectionEnd = textarea.value.length;
                        }
                    }
                },
                destroy() {
                    closePanel(null);
                },
            };
        }

        view.dispatch({
            effects: compartment.reconfigure(showPanel.of(panelConstructor)),
        });
    });
}

function buildPanelDOM(
    initialText: string,
    closePanel: (result: string | null) => void,
): HTMLElement {
    const container = document.createElement('div');
    container.className = 'llm-question-bar';

    const textarea = document.createElement('textarea');
    textarea.className = 'llm-question-bar-input';
    textarea.placeholder = 'Ask a question... (Cmd/Ctrl+Enter to submit, Esc to cancel)';
    textarea.value = initialText;
    textarea.rows = 2;

    textarea.addEventListener('keydown', (e: KeyboardEvent) => {
        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            e.stopPropagation();
            submit();
        } else if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            closePanel(null);
        }
    });

    const buttonRow = document.createElement('div');
    buttonRow.className = 'llm-question-bar-buttons';

    const submitBtn = document.createElement('button');
    submitBtn.className = 'llm-question-bar-submit';
    submitBtn.textContent = 'Submit';
    submitBtn.addEventListener('click', () => submit());

    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'llm-question-bar-cancel';
    cancelBtn.textContent = 'Cancel';
    cancelBtn.addEventListener('click', () => closePanel(null));

    buttonRow.appendChild(cancelBtn);
    buttonRow.appendChild(submitBtn);

    container.appendChild(textarea);
    container.appendChild(buttonRow);

    function submit() {
        const trimmed = textarea.value.trim();
        if (!trimmed) return;
        closePanel(trimmed);
    }

    return container;
}
