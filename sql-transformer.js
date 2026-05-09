/**
 * Custom Metro Babel transformer for .sql files.
 *
 * Metro's babelTransformerPath hook lets us intercept files before they are
 * parsed as JavaScript. For .sql files we replace the raw SQL source with a
 * tiny ESM module that exports the SQL as a string. This means that:
 *
 *   import m0000 from './0000_lowly_wonder_man.sql'
 *
 * in migrations.js results in m0000 being the raw SQL string, which is
 * exactly what drizzle-orm/expo-sqlite's migrate() expects — it calls
 * query.split('--> statement-breakpoint') on it.
 *
 * All other file types are passed through to the upstream metro-babel-transformer
 * unchanged.
 *
 * Why ESM export default (not module.exports):
 *   Hermes / Expo SDK 54 run in a stricter ESM-leaning module system.
 *   CJS module.exports = `...` gets transpiled in a way that injects a
 *   require() call at runtime, where it doesn't exist, causing:
 *     ReferenceError: Property 'require' doesn't exist
 *   Using "export default" lets Metro/Babel handle interop correctly.
 *
 * Why JSON.stringify instead of a template literal:
 *   JSON.stringify safely escapes backticks, embedded newlines, Unicode, and
 *   any other characters that would break manual escaping.
 */

const upstreamTransformer = require('metro-babel-transformer');

module.exports.transform = function transform(props) {
  const { filename, src } = props;

  if (filename.endsWith('.sql')) {
    // Convert SQL to an ESM module exporting the SQL string.
    // JSON.stringify handles all escaping (backticks, newlines, quotes, etc.).
    const transformedSrc = `export default ${JSON.stringify(src)};`;
    return upstreamTransformer.transform({ ...props, src: transformedSrc });
  }

  // Pass all non-SQL files through unchanged, spreading props so any new
  // Metro options added in future SDK versions propagate automatically.
  return upstreamTransformer.transform(props);
};
