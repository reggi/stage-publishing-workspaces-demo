const assert = require('node:assert/strict')
const { test } = require('node:test')
const { normalizeName } = require('../lib/index.js')

test('trims whitespace around a name', () => {
  assert.equal(normalizeName('  npm  '), 'npm')
})

test('normalizes whitespace inside a name', () => {
  assert.equal(normalizeName('npm\t  CLI'), 'npm CLI')
})

test('accepts names that can be converted to strings', () => {
  assert.equal(normalizeName(123), '123')
})
