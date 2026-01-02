const cheerio = require('cheerio')
const fs = require('fs')
const path = require('path')
const getPost = require('./get-post')

/**
 * Parse Medium export HTML file to extract bookmarked article URLs
 * @param {string} exportPath - Path to the Medium export folder or bookmarks.html file
 * @param {object} program - Options object (output, hugo, frontmatter, etc.)
 * @returns {Promise} - Promise that resolves when all bookmarks are exported
 */
module.exports = async function(exportPath, program = {}) {
  if (!exportPath) {
    throw new Error('No export path provided')
  }

  let bookmarksFilePath = exportPath

  // If it's a directory, look for bookmarks/bookmarks.html
  const stats = fs.statSync(exportPath)
  if (stats.isDirectory()) {
    // Try common locations for bookmarks in Medium export
    const possiblePaths = [
      path.join(exportPath, 'bookmarks', 'bookmarks.html'),
      path.join(exportPath, 'bookmarks.html')
    ]

    bookmarksFilePath = null
    for (const possiblePath of possiblePaths) {
      if (fs.existsSync(possiblePath)) {
        bookmarksFilePath = possiblePath
        break
      }
    }

    if (!bookmarksFilePath) {
      throw new Error(
        `Could not find bookmarks.html in ${exportPath}. Expected locations: ${possiblePaths.join(
          ', '
        )}`
      )
    }
  }

  // Read and parse the HTML file
  console.log(`Reading bookmarks from: ${bookmarksFilePath}`)
  const html = fs.readFileSync(bookmarksFilePath, 'utf8')
  const $ = cheerio.load(html)

  // Extract Medium article URLs from the bookmarks
  const urls = []
  $('a').each((i, elem) => {
    const href = $(elem).attr('href')
    if (href && href.includes('medium.com')) {
      // Remove any tracking parameters or anchors
      const cleanUrl = href.split('?')[0].split('#')[0]
      if (cleanUrl && !urls.includes(cleanUrl)) {
        urls.push(cleanUrl)
      }
    }
  })

  console.log(`Found ${urls.length} bookmarked articles`)

  if (urls.length === 0) {
    console.log('No Medium URLs found in bookmarks')
    return []
  }

  // Export each bookmarked article
  const promises = []
  urls.forEach((url, index) => {
    console.log(`[${index + 1}/${urls.length}] Processing: ${url}`)
    promises.push(
      getPost(url, program).catch(err => {
        console.error(`Failed to export ${url}:`, err.message)
        return null
      })
    )
  })

  return Promise.all(promises)
    .then(results => {
      const successful = results.filter(r => r !== null).length
      console.log(
        `\nExport complete! Successfully exported ${successful}/${
          urls.length
        } articles`
      )
      return results
    })
    .catch(err => {
      console.error('Error during export:', err)
      throw err
    })
}
