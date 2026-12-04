const assert = require('node:assert/strict')
const { test } = require('node:test')
const { greet } = require('../lib/index.js')

test('formats a greeting', () => {
  assert.equal(greet('npm'), 'Hello, npm!')
})

test('uses utils to normalize the name', () => {
  assert.equal(greet('  npm\t  CLI  '), 'Hello, npm CLI!')
})
