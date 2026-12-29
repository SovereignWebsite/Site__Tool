/* home.test.mjs: the home of the tools links to the tools and loads nothing of theirs (cl-1.security.semgrep, 29 December 2026), and the page is what the list gives. */
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const html = readFileSync('site/index.html', 'utf8'), { groups } = JSON.parse(readFileSync('site/data/tools.json', 'utf8')), tools = groups.flatMap(g => g.tools)
test('the page is what site/data/tools.json gives', () => { execFileSync('python3', ['tools/home/build.py', 'check']) })
test('no script, no frame, and every file that is loaded is ours', () => {
    assert.doesNotMatch(html, /<script|<iframe|<object|<embed|\son\w+=/i); assert.match(html, /default-src 'none'; style-src 'self'; img-src 'self'/)
    for (const [, at] of html.matchAll(/<(?:img|link rel="stylesheet")[^>]*?(?:src|href)="([^"]+)"/g)) { assert.match(at, /^\/[a-z]/, at); assert.ok(existsSync('site' + at), at) }
    assert.doesNotMatch(readFileSync('site/home.css', 'utf8'), /@import|url\(/)
})
test('each tool that opens stands on the page once, with https; one that is coming has no address', () => {
    for (const t of tools) if (t.status === 'soon') { assert.equal(t.url, undefined, t.name); assert.ok(html.includes(t.name)) } else { assert.match(t.url, /^https:\/\/[a-z.-]+\/[\w./-]*$/, t.name); assert.equal(html.split(`href="${t.url}"`).length, 2, t.name) }
    assert.equal(new Set(tools.map(t => t.name)).size, tools.length)
})
