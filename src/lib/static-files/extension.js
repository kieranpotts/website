'use strict'

const File = require('vinyl')

/**
 * Antora extension that publishes verbatim files from a component's
 * `modules/ROOT/static/` directory at the component's URL path.
 *
 * Example: standards' `src/modules/ROOT/static/002/AGENTS.md` is published at
 * `/standards/002/AGENTS.md`.
 *
 * Paths with a file or folder name that starts with an underscore are
 * skipped, eg. `static/_060/AGENTS.md`. This matches how Antora treats
 * underscore-prefixed pages, images, and attachments — it ignores them.
 *
 * Only the ROOT module is handled. Registered under `antora.extensions`.
 */

const STATIC_DIR = 'modules/ROOT/static/'

module.exports.register = function register (context) {
  let captured = []

  context.on('contentAggregated', ({ contentAggregate }) => {
    captured = []
    for (const { name, files } of contentAggregate) {
      for (const file of files) {
        const path = file.path.replace(/\\/g, '/')
        if (!path.startsWith(STATIC_DIR)) continue
        const relative = path.slice(STATIC_DIR.length)
        if (relative.split('/').some((segment) => segment.startsWith('_'))) continue
        captured.push({ out: `${name}/${relative}`, contents: file.contents })
      }
    }
  })

  context.on('beforePublish', ({ siteCatalog }) => {
    siteCatalog.addFiles(captured.map(({ out, contents }) => new File({ contents, out: { path: out } })))
    context.getLogger('static-files').info(`published ${captured.length} static file(s)`)
    captured = []
  })
}
