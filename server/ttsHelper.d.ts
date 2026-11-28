export declare const TTS_LANG_MAP: Record<string, string>;
export declare function resolveTtsLang(rawLang?: string): string;
export declare function splitTtsChunks(rawText: string, maxLen?: number): string[];
export declare function fetchTtsAudioBuffer(text: string, rawLang?: string): Promise<Buffer>;
