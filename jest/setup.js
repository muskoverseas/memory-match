// Tests never play sound: the audio module is replaced with a silent stand-in.
jest.mock('expo-audio', () => ({
  createAudioPlayer: () => ({
    volume: 1,
    play: () => {},
    seekTo: () => Promise.resolve(),
    remove: () => {},
  }),
  setAudioModeAsync: () => Promise.resolve(),
}));
