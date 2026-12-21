import { Howl, Howler } from 'howler';
import { effect } from '@preact/signals';
import { settings } from '../settings/settings';
import type { GameEvent } from '../game-engine/events';

export type SoundEvent = 'ui.click' | 'game.start' | 'card.flip' | 'game.correct' | 'game.wrong' | 'game.match' | 'game.targetHit' | 'maze.move' | 'maze.blocked' | 'game.finish' | 'game.record';
export interface AudioSources { effects: Partial<Record<SoundEvent, string>>; music?: string }

class AudioService {
  private sounds = new Map<SoundEvent, Howl>();
  private music?: Howl;
  private sources: AudioSources = { effects: {} };
  private activated = false;
  private visible = true;
  private paused = false;
  private previewingMusic = false;
  private lastMazeSoundAt = -Infinity;
  private musicPlayId?: number;
  private musicRequested = false;
  private unsubscribe?: () => void;

  configure(sources: AudioSources) {
    this.disposeSounds();
    this.sources = sources;
  }

  connect() {
    if (this.unsubscribe) return;
    this.visible = !document.hidden && document.hasFocus();
    this.unsubscribe = effect(() => {
      const state = settings.value;
      this.sounds.forEach(sound => { sound.volume(state.soundVolume); if (!state.soundEnabled) sound.stop(); });
      this.music?.volume(state.musicVolume);
      this.syncMusic();
    });
    document.addEventListener('visibilitychange', this.onVisibility);
    window.addEventListener('blur', this.onVisibility);
    window.addEventListener('focus', this.onVisibility);
    document.addEventListener('pointerdown', this.onGesture, { capture: true });
    document.addEventListener('pointerup', this.onGesture, { capture: true });
    document.addEventListener('keydown', this.onGesture, { capture: true });
  }

  activate() {
    if (!this.activated && navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    this.activated = true;
    this.visible = !document.hidden;
    if (Howler.ctx?.state === 'suspended') void Howler.ctx.resume().catch(() => undefined);
    this.syncMusic();
  }

  play(event: SoundEvent, preview = false) {
    if (!this.activated || !this.visible || (!preview && this.paused) || !settings.value.soundEnabled) return;
    const source = this.sources.effects[event];
    if (!source) return;
    let sound = this.sounds.get(event);
    if (!sound) {
      sound = new Howl({ src: [source], volume: settings.value.soundVolume, onplayerror: () => sound?.stop() });
      this.sounds.set(event, sound);
    }
    sound.stop();
    sound.play();
  }

  handleGameEvent(event: GameEvent) {
    switch (event.type) {
      case 'game.start':
        this.lastMazeSoundAt = -Infinity;
        this.setPaused(false);
        if (event.gameId !== 'reaction') this.play(event.type);
        break;
      case 'game.resume':
        this.setPaused(false);
        break;
      case 'game.pause':
      case 'game.abort':
        this.setPaused(true);
        break;
      case 'game.restart':
        this.stopEffects();
        break;
      case 'game.finish':
        this.setPaused(true);
        this.play(event.type, true);
        break;
      case 'game.record':
        this.stopEffects();
        this.play(event.type, true);
        break;
      case 'maze.move':
      case 'maze.blocked':
        if (event.elapsedMs - this.lastMazeSoundAt < 75) break;
        this.lastMazeSoundAt = event.elapsedMs;
        this.play(event.type);
        break;
      default:
        this.play(event.type);
    }
  }

  setPaused(paused: boolean) {
    this.paused = paused;
    if (paused) this.stopEffects();
    this.syncMusic();
  }

  previewMusic(active: boolean) {
    this.previewingMusic = active;
    if (active) this.activate();
    this.syncMusic();
  }

  stopEffects() { this.sounds.forEach(sound => sound.stop()); }

  releaseEffects() {
    this.sounds.forEach(sound => sound.unload());
    this.sounds.clear();
  }

  private syncMusic() {
    const state = settings.value;
    if (!this.activated || !this.visible || (this.paused && !this.previewingMusic) || !state.musicEnabled || !this.sources.music) {
      if (this.musicRequested) this.music?.pause(this.musicPlayId);
      this.musicRequested = false;
      return;
    }
    this.music ??= new Howl({
      src: [this.sources.music], loop: true, volume: state.musicVolume,
      onplayerror: () => { this.musicRequested = false; this.music?.stop(); this.musicPlayId = undefined; },
    });
    if (this.musicRequested) return;
    this.musicRequested = true;
    this.musicPlayId = this.music.play(this.musicPlayId);
  }

  private onGesture = (event: Event) => {
    if (event.isTrusted && !this.activated) this.activate();
  };

  private onVisibility = () => {
    this.visible = !document.hidden && document.hasFocus();
    if (!this.visible) this.stopEffects();
    this.syncMusic();
  };

  private disposeSounds() {
    this.releaseEffects();
    this.music?.unload();
    this.music = undefined;
    this.musicPlayId = undefined;
    this.musicRequested = false;
  }

  disconnect() {
    this.unsubscribe?.();
    this.unsubscribe = undefined;
    document.removeEventListener('visibilitychange', this.onVisibility);
    window.removeEventListener('blur', this.onVisibility);
    window.removeEventListener('focus', this.onVisibility);
    document.removeEventListener('pointerdown', this.onGesture, { capture: true });
    document.removeEventListener('pointerup', this.onGesture, { capture: true });
    document.removeEventListener('keydown', this.onGesture, { capture: true });
    this.disposeSounds();
    this.activated = false;
    this.paused = false;
    this.previewingMusic = false;
  }
}

export const audioService = new AudioService();
