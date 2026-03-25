import { App, PluginSettingTab, Setting } from 'obsidian';
import type LLMPromptPlugin from './main';

export class LLMPromptSettingTab extends PluginSettingTab {
    plugin: LLMPromptPlugin;

    constructor(app: App, plugin: LLMPromptPlugin) {
        super(app, plugin);
        this.plugin = plugin;
    }

    display(): void {
        const { containerEl } = this;
        containerEl.empty();

        new Setting(containerEl)
            .setName('Redis host')
            .setDesc('Hostname for the Redis server')
            .addText(text => text
                .setPlaceholder('localhost')
                .setValue(this.plugin.settings.redisHost)
                .onChange(async (value) => {
                    this.plugin.settings.redisHost = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('Redis port')
            .setDesc('Port for the Redis server')
            .addText(text => text
                .setPlaceholder('6379')
                .setValue(String(this.plugin.settings.redisPort))
                .onChange(async (value) => {
                    this.plugin.settings.redisPort = parseInt(value) || 6379;
                    await this.plugin.saveSettings();
                }));
    }
}
