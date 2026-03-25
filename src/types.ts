export interface Selection {
    startLine: number; // 1-based
    text: string;
}

export interface HistoryEntry {
    question: string;
    file: string;
}

export interface LLMPromptSettings {
    redisHost: string;
    redisPort: number;
}

export const DEFAULT_SETTINGS: LLMPromptSettings = {
    redisHost: 'localhost',
    redisPort: 6379,
};
