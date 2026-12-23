'use strict'

const File = require('vinyl')

/**
 * Antora extension that publishes verbatim files from a component's
 * `modules/ROOT/static/` directory at the component's URL path.
 *
 * Example: standards' `src/modules/ROOT/static/002/AGENTS.md` is published at
 * `/standards/002/AGENTS.md`.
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
        captured.push({ out: `${name}/${path.slice(STATIC_DIR.length)}`, contents: file.contents })
      }
    }
  })

  context.on('beforePublish', ({ siteCatalog }) => {
    siteCatalog.addFiles(captured.map(({ out, contents }) => new File({ contents, out: { path: out } })))
    context.getLogger('static-files').info(`published ${captured.length} static file(s)`)
    captured = []
  })
}
