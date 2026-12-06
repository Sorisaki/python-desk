// Pure-Node read-only ZIP reader (stored + deflate) and minimal stored-ZIP builder for EPUB/archive tests.
import { inflateRawSync } from 'node:zlib'

const CRC_TABLE = (() => {
  const tbl = new Uint32Array(256)
  for (let i = 0; i < 256; i++) {
    let c = i
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1)
    }
    tbl[i] = c >>> 0
  }
  return tbl
})()

function crc32 (buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  }
  return (c ^ 0xffffffff) >>> 0
}

function sanitizeZipEntryName (rawName) {
  const norm = String(rawName).replace(/\\/g, '/')
  if (norm.startsWith('/') || /^[A-Za-z]:/.test(norm)) {
    throw new Error(`Absolute ZIP entry path rejected: ${rawName}`)
  }
  const parts = norm.split('/')
  if (parts.includes('..')) {
    throw new Error(`ZIP path traversal rejected: ${rawName}`)
  }
  return norm
}

function findEocdOffset (buffer) {
  const minOffset = Math.max(0, buffer.length - 65557)
  for (let i = buffer.length - 22; i >= minOffset; i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      return i
    }
  }
  throw new Error('Invalid ZIP: End of Central Directory signature not found')
}

export function listZipEntries (buffer) {
  const buf = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer)
  const eocd = findEocdOffset(buf)
  const totalEntries = buf.readUInt16LE(eocd + 10)
  let offset = buf.readUInt32LE(eocd + 16)
  const entries = []

  for (let idx = 0; idx < totalEntries; idx++) {
    if (buf.readUInt32LE(offset) !== 0x02014b50) {
      throw new Error(`Invalid ZIP central directory header at offset ${offset}`)
    }
    const method = buf.readUInt16LE(offset + 10)
    const compressedSize = buf.readUInt32LE(offset + 20)
    const uncompressedSize = buf.readUInt32LE(offset + 24)
    const nameLen = buf.readUInt16LE(offset + 28)
    const extraLen = buf.readUInt16LE(offset + 30)
    const commentLen = buf.readUInt16LE(offset + 32)
    const localHeaderOffset = buf.readUInt32LE(offset + 42)
    const rawName = buf.subarray(offset + 46, offset + 46 + nameLen).toString('utf8')
    offset += 46 + nameLen + extraLen + commentLen

    const name = sanitizeZipEntryName(rawName)
    if (!name || name.endsWith('/')) continue
    entries.push({
      name,
      method,
      compressedSize,
      uncompressedSize,
      localHeaderOffset
    })
  }
  return entries
}

export function readZipEntry (buffer, entryName) {
  const buf = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer)
  const target = sanitizeZipEntryName(entryName).replace(/^\.\//, '')
  const entries = listZipEntries(buf)
  const entry = entries.find((e) => e.name === target || e.name.toLowerCase() === target.toLowerCase())
  if (!entry) {
    throw new Error(`ZIP entry not found: ${entryName}`)
  }

  const localOffset = entry.localHeaderOffset
  if (buf.readUInt32LE(localOffset) !== 0x04034b50) {
    throw new Error(`Invalid ZIP local file header for ${entry.name}`)
  }
  const lNameLen = buf.readUInt16LE(localOffset + 26)
  const lExtraLen = buf.readUInt16LE(localOffset + 28)
  const dataStart = localOffset + 30 + lNameLen + lExtraLen
  const compressed = buf.subarray(dataStart, dataStart + entry.compressedSize)

  if (entry.method === 0) return Buffer.from(compressed)
  if (entry.method === 8) return inflateRawSync(compressed)
  throw new Error(`Unsupported ZIP compression method ${entry.method} for ${entry.name}`)
}

export function createStoredZip (entries) {
  const localChunks = []
  const centralChunks = []
  let offset = 0

  for (const item of entries) {
    const name = sanitizeZipEntryName(item.name)
    const nameBuf = Buffer.from(name, 'utf8')
    const dataBuf = Buffer.isBuffer(item.data) ? item.data : Buffer.from(String(item.data ?? ''), 'utf8')
    const crc = crc32(dataBuf)

    const local = Buffer.alloc(30)
    local.writeUInt32LE(0x04034b50, 0)
    local.writeUInt16LE(20, 4) // version needed
    local.writeUInt16LE(0x0800, 6) // UTF-8 flag
    local.writeUInt16LE(0, 8) // stored
    local.writeUInt16LE(0, 10)
    local.writeUInt16LE(0, 12)
    local.writeUInt32LE(crc, 14)
    local.writeUInt32LE(dataBuf.length, 18)
    local.writeUInt32LE(dataBuf.length, 22)
    local.writeUInt16LE(nameBuf.length, 26)
    local.writeUInt16LE(0, 28)

    localChunks.push(local, nameBuf, dataBuf)

    const central = Buffer.alloc(46)
    central.writeUInt32LE(0x02014b50, 0)
    central.writeUInt16LE(20, 4)
    central.writeUInt16LE(20, 6)
    central.writeUInt16LE(0x0800, 8) // UTF-8 flag
    central.writeUInt16LE(0, 10) // stored
    central.writeUInt16LE(0, 12)
    central.writeUInt16LE(0, 14)
    central.writeUInt32LE(crc, 16)
    central.writeUInt32LE(dataBuf.length, 20)
    central.writeUInt32LE(dataBuf.length, 24)
    central.writeUInt16LE(nameBuf.length, 28)
    central.writeUInt16LE(0, 30)
    central.writeUInt16LE(0, 32)
    central.writeUInt16LE(0, 34)
    central.writeUInt16LE(0, 36)
    central.writeUInt32LE(0, 38)
    central.writeUInt32LE(offset, 42)

    centralChunks.push(central, nameBuf)
    offset += local.length + nameBuf.length + dataBuf.length
  }

  const centralDirBuf = Buffer.concat(centralChunks)
  const eocd = Buffer.alloc(22)
  eocd.writeUInt32LE(0x06054b50, 0)
  eocd.writeUInt16LE(0, 4)
  eocd.writeUInt16LE(0, 6)
  eocd.writeUInt16LE(entries.length, 8)
  eocd.writeUInt16LE(entries.length, 10)
  eocd.writeUInt32LE(centralDirBuf.length, 12)
  eocd.writeUInt32LE(offset, 16)
  eocd.writeUInt16LE(0, 20)

  return Buffer.concat([...localChunks, centralDirBuf, eocd])
}
