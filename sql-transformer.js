/**
 * Custom Metro Babel transformer for .sql files.
 *
 * Metro's babelTransformerPath hook lets us intercept files before they are
 * parsed as JavaScript. For .sql files we replace the raw SQL source with a
 * tiny JS module that exports the SQL as a string literal. This means that:
 *
 *   import m0000 from './0000_lowly_wonder_man.sql'
 *
 * in migrations.js results in m0000 being the raw SQL string, which is
 * exactly what drizzle-orm/expo-sqlite's migrate() expects — it calls
 * query.split('--> statement-breakpoint') on it.
 *
 * All other file types are passed through to the upstream metro-babel-transformer
 * unchanged.
 */

const upstreamTransformer = require('metro-babel-transformer');
const path = require('path');

exports.transform = function (params) {
  const { filename, src } = params;

  if (path.extname(filename) === '.sql') {
    // Escape characters that would break a JS template literal.
    const escaped = src
      .replace(/\\/g, '\\\\')
      .replace(/`/g, '\\`')
      .replace(/\$\{/g, '\\${');

    // Emit a CJS module whose default export is the raw SQL string.
    // metro-babel-transformer will parse this as JS and produce a valid AST.
    const jsSrc = `module.exports = \`${escaped}\`;`;

    return upstreamTransformer.transform({ ...params, src: jsSrc });
  }

  return upstreamTransformer.transform(params);
};
