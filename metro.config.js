const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// The sound effects are Ogg files, which the bundler does not treat as assets by default.
config.resolver.assetExts.push('ogg');

module.exports = config;
