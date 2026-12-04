const assert = require('node:assert/strict')
const { test } = require('node:test')
const { greet } = require('../lib/index.js')

test('greets the supplied name through both workspaces', () => {
  assert.equal(greet('npm'), 'Hello, npm!')
})

test('trims whitespace around the supplied name', () => {
  assert.equal(greet('  npm  '), 'Hello, npm!')
})

test('normalizes whitespace inside the supplied name', () => {
  assert.equal(greet('npm\t  CLI'), 'Hello, npm CLI!')
})
