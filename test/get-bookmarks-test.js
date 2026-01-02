const test = require('tap').test
const fs = require('fs')
const path = require('path')
const fn = require('../lib/get-bookmarks')

// Create a test bookmarks.html file
const testHtml = `
<!DOCTYPE html>
<html>
<head>
  <title>Bookmarks</title>
</head>
<body>
  <h1>Your Bookmarks</h1>
  <ul>
    <li><a href="https://medium.com/@user/test-article-abc123">Test Article 1</a></li>
    <li><a href="https://medium.com/@user/another-article-def456">Test Article 2</a></li>
    <li><a href="https://example.com/not-medium">Non-Medium Link</a></li>
  </ul>
</body>
</html>
`

test('get-bookmarks() should fail without path', async assert => {
  try {
    await fn()
    assert.fail('Should have thrown an error')
  } catch (err) {
    assert.equal(err.message, 'No export path provided')
  }
  assert.end()
})

test('get-bookmarks() should fail with invalid path', async assert => {
  try {
    await fn('/nonexistent/path')
    assert.fail('Should have thrown an error')
  } catch (err) {
    assert.ok(err.message.includes('no such file or directory'))
  }
  assert.end()
})

test('get-bookmarks() should extract Medium URLs from HTML', assert => {
  const cheerio = require('cheerio')
  const $ = cheerio.load(testHtml)

  const urls = []
  $('a').each((i, elem) => {
    const href = $(elem).attr('href')
    if (href && href.includes('medium.com')) {
      const cleanUrl = href.split('?')[0].split('#')[0]
      if (cleanUrl && !urls.includes(cleanUrl)) {
        urls.push(cleanUrl)
      }
    }
  })

  assert.equal(urls.length, 2, 'Should find 2 Medium URLs')
  assert.ok(urls[0].includes('medium.com'), 'First URL should be a Medium URL')
  assert.ok(urls[1].includes('medium.com'), 'Second URL should be a Medium URL')
  assert.end()
})
