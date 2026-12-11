// Minimal types for @met4citizen/talkinghead (the package ships plain JS)
declare module "@met4citizen/talkinghead" {
  export class TalkingHead {
    constructor(node: HTMLElement, opt?: Record<string, unknown>);
    lipsync: Record<string, unknown>;
    isSpeaking: boolean;
    showAvatar(avatar: Record<string, unknown>, onprogress?: ((e: ProgressEvent) => void) | null): Promise<void>;
    speakAudio(audio: { audio: AudioBuffer; words?: string[]; wtimes?: number[]; wdurations?: number[] }, opt?: Record<string, unknown>): void;
    speakMarker(fn: () => void): void;
    stopSpeaking(): void;
    setMood(mood: string): void;
    lookAtCamera(t: number): void;
    makeEyeContact(t: number): void;
    playGesture(name: string, dur?: number, mirror?: boolean, ms?: number): void;
    start(): void;
    stop(): void;
  }
}
declare module "@met4citizen/talkinghead/modules/lipsync-en.mjs" {
  export class LipsyncEn {}
}
