const normalizeName = name => String(name).normalize('NFC').trim().replace(/\s+/g, ' ')

module.exports = { normalizeName }
