import Redis from 'ioredis';
import { HistoryEntry, LLMPromptSettings } from './types';

export const HISTORY_KEY = 'sublime_text:llm_prompt:history';
const HISTORY_MAX = 500;

export async function savePrompt(
    question: string,
    filePath: string,
    settings: LLMPromptSettings,
): Promise<void> {
    const redis = new Redis({
        host: settings.redisHost,
        port: settings.redisPort,
        lazyConnect: true,
        connectTimeout: 2000,
        maxRetriesPerRequest: 1,
    });
    try {
        await redis.connect();
        const entry = JSON.stringify({ question, file: filePath });
        const score = Date.now() / 1000;
        await redis.zadd(HISTORY_KEY, score.toString(), entry);
        await redis.zremrangebyrank(HISTORY_KEY, 0, -(HISTORY_MAX + 1));
    } catch {
        // silently swallow errors
    } finally {
        redis.disconnect();
    }
}

export async function getHistory(
    settings: LLMPromptSettings,
): Promise<HistoryEntry[]> {
    const redis = new Redis({
        host: settings.redisHost,
        port: settings.redisPort,
        lazyConnect: true,
        connectTimeout: 2000,
        maxRetriesPerRequest: 1,
    });
    try {
        await redis.connect();
        const raw = await redis.zrevrange(HISTORY_KEY, 0, -1);
        return raw.map(e => JSON.parse(e) as HistoryEntry);
    } catch {
        return [];
    } finally {
        redis.disconnect();
    }
}
