const { normalizeName } = require('@dopler-effect-2019/stage-publishing-workspaces-demo-utils')

const greet = name => `Hello, ${normalizeName(name)}!`

module.exports = { greet }
