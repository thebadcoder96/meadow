const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

// Allow Metro to bundle .sql migration files imported by drizzle migrations.js
config.resolver.assetExts.push('sql');

module.exports = withNativeWind(config, { input: './global.css' });
