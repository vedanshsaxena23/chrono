import { BaseDirectory, exists, readTextFile, writeTextFile } from "@tauri-apps/plugin-fs";
import defaultThemes from "../themes.json";
import type { ThemeConfig } from "../App";


const THEME_FILE = "themes.json";

export async function loadUserThemes(): Promise<ThemeConfig[]> {
    // Skip Tauri FS calls when running in a regular web browser
    if (typeof window === 'undefined' || !('__TAURI_INTERNALS__' in window)) {
        return defaultThemes;
    }
    
    try {
        const fileExists = await exists(THEME_FILE, {baseDir: BaseDirectory.AppData});

        if (!fileExists) {
            await writeTextFile(THEME_FILE, JSON.stringify(defaultThemes, null, 2), {
                baseDir: BaseDirectory.AppData
            });
            return defaultThemes;
        }

        const content = await readTextFile(THEME_FILE, {baseDir: BaseDirectory.AppData});
        const parsed = JSON.parse(content);
        return Array.isArray(parsed) && parsed.length > 0 ? parsed : defaultThemes;
    } catch (err) {
        console.error("Failed to load theems.json from AppData, using defaults:", err);
        return defaultThemes;
    }
}