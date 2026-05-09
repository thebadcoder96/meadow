const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

// Treat .sql files as source modules (not assets) so Metro resolves them
// when migrations.js imports them. The custom transformer (sql-transformer.js)
// wraps each SQL file's contents in a JS module.exports string, which is
// what drizzle-orm/expo-sqlite's migrate() needs — it calls
// query.split('--> statement-breakpoint') on the raw SQL string.
config.resolver.sourceExts.push('sql');
config.transformer.babelTransformerPath = require.resolve('./sql-transformer');

module.exports = withNativeWind(config, { input: './global.css' });
