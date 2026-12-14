// Tests never show ads: the ads service is replaced, so the native ads SDK is never loaded.
jest.mock('../src/services/ads', () => ({
  initAds: () => Promise.resolve(),
  showInterstitialThen: (next) => next(),
}));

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
