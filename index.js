#! /usr/bin/env node

if (require.main !== module) {
  module.exports = {
    getFeed: require('./lib/get-feed'),
    getPost: require('./lib/get-post'),
    getBookmarks: require('./lib/get-bookmarks')
  }
} else {
  const program = require('commander')
  const package = require('./package.json')

  program
    .version(package.version)
    .description(package.description)
    .usage('[options] <medium post or feed url>')
    .option('-I, --info', 'Show information about the medium post')
    .option(
      '-O, --output <destination>',
      'File (if URL is a post) or directory (if URL is a feed) to output to'
    )
    .option(
      '-B, --bookmarks <path>',
      'Export bookmarks from Medium export folder or bookmarks.html file'
    )
    .option('--hugo', 'use gohugo.io specific shortcodes')
    .option(
      '--jekyll',
      'prefix the files with date, place images in an assets/'
    )
    .option('--frontmatter', 'enable markdown frontmatter')
    .option('-d, --debug', 'Show debugging info')
    .on('--help', function() {
      console.log('  Examples:')
      console.log('')
      console.log('    $ mediumexporter -O content mediumurl')
      console.log('    $ mediumexporter --hugo mediumurl')
      console.log('    $ mediumexporter -B /path/to/medium-export -O content')
      console.log('')
    })

  program.parse(process.argv)

  // Handle bookmarks export
  if (program.bookmarks) {
    require('./lib/get-bookmarks')(program.bookmarks, program)
    return
  }

  var mediumURL = program.args[0]

  if (!mediumURL) {
    console.log('missing medium url')
    return
  }

  if (mediumURL.match(/medium\.com\/feed\//)) {
    require('./lib/get-feed')(mediumURL, program)
  } else {
    require('./lib/get-post')(mediumURL, program)
  }
}
