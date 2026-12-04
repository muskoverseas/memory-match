import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { AppState } from 'react-native';

/**
 * Short sound effects. Every file is from Kenney (CC0); see
 * assets/game/sounds/SOURCE.md for where each one came from.
 */
const SOURCES = {
  cardFlip: require('../../assets/game/sounds/card-flip.ogg'),
  peekEnd: require('../../assets/game/sounds/peek-end.ogg'),
  match: require('../../assets/game/sounds/match.ogg'),
  mismatch: require('../../assets/game/sounds/mismatch.ogg'),
  tap: require('../../assets/game/sounds/tap.ogg'),
  tick: require('../../assets/game/sounds/tick.ogg'),
  stamp: require('../../assets/game/sounds/stamp.ogg'),
  stageClear: require('../../assets/game/sounds/stage-clear.ogg'),
  stageFail: require('../../assets/game/sounds/stage-fail.ogg'),
  star: require('../../assets/game/sounds/star.ogg'),
  hop: require('../../assets/game/sounds/hop.ogg'),
} as const;

export type SoundName = keyof typeof SOURCES;

/** Loudness per sound (0 to 1). Taps and ticks are frequent, so they sit quieter. */
const VOLUME: Record<SoundName, number> = {
  cardFlip: 0.7,
  peekEnd: 0.7,
  match: 0.9,
  mismatch: 0.6,
  tap: 0.5,
  tick: 0.5,
  stamp: 0.9,
  stageClear: 1,
  stageFail: 0.7,
  star: 0.7,
  hop: 0.5,
};

// One player per sound, created the first time it is needed and then reused.
const players: Partial<Record<SoundName, AudioPlayer>> = {};
let enabled = true;
let modeSet = false;

function prepareAudioMode() {
  if (modeSet) return;
  modeSet = true;
  // Effects respect the phone's silent switch and play over the player's own
  // music instead of stopping it.
  setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch(() => {});
}

/** Turned on and off by the "Sound effects" switch in Settings. */
export function setSoundEnabled(value: boolean) {
  enabled = value;
}

/** Plays one effect from its start. Does nothing when sound is off, and never throws. */
export function playSound(name: SoundName) {
  if (!enabled) return;
  try {
    prepareAudioMode();
    let player = players[name];
    if (!player) {
      player = createAudioPlayer(SOURCES[name]);
      player.volume = VOLUME[name];
      players[name] = player;
    }
    const ready = player;
    // Rewind first: a player that has reached its end stays there.
    ready
      .seekTo(0)
      .catch(() => {})
      .then(() => {
        if (enabled) ready.play();
      })
      .catch(() => {});
  } catch {
    // A sound that fails to load must never get in the way of the game.
  }
}

// Background music: one looping track (see assets/game/sounds/SOURCE.md),
// kept well under the effects so they stay easy to hear.
const MUSIC_SOURCE = require('../../assets/game/sounds/music.mp3');
const MUSIC_VOLUME = 0.3;

let musicPlayer: AudioPlayer | null = null;
let musicEnabled = false;
let appActive = AppState.currentState !== 'background';

function syncMusic() {
  try {
    if (musicEnabled && appActive) {
      prepareAudioMode();
      if (!musicPlayer) {
        musicPlayer = createAudioPlayer(MUSIC_SOURCE);
        musicPlayer.loop = true;
        musicPlayer.volume = MUSIC_VOLUME;
      }
      musicPlayer.play();
    } else {
      musicPlayer?.pause();
    }
  } catch {
    // Music that fails to load must never get in the way of the game.
  }
}

// The music stops when the app leaves the screen and picks up where it was on return.
AppState.addEventListener('change', (state) => {
  appActive = state === 'active';
  syncMusic();
});

/** Turned on and off by the "Music" switch in Settings. */
export function setMusicEnabled(value: boolean) {
  musicEnabled = value;
  syncMusic();
}
