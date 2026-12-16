const fs = require('fs/promises');
const path = require('path');
const { RESOURCE } = require('./config');

const DATA_FILE = path.join(__dirname, '..', 'data', `${RESOURCE}.json`);

async function ensureDataFile() {
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    await fs.writeFile(DATA_FILE, '[]\n', 'utf8');
  }
}

async function readAll() {
  await ensureDataFile();
  const content = await fs.readFile(DATA_FILE, 'utf8');
  return JSON.parse(content);
}

async function writeAll(records) {
  await fs.writeFile(DATA_FILE, `${JSON.stringify(records, null, 2)}\n`, 'utf8');
}

module.exports = { ensureDataFile, readAll, writeAll };
