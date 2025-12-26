const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'accounts.json');

function ensureData() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, JSON.stringify({}), 'utf8');
}

function readAll() {
  ensureData();
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  try {
    return JSON.parse(raw || '{}');
  } catch (e) {
    return {};
  }
}

function writeAll(obj) {
  ensureData();
  fs.writeFileSync(DATA_FILE, JSON.stringify(obj, null, 2), 'utf8');
}

function getAccount(msisdn) {
  const all = readAll();
  return all[msisdn] || null;
}

function getOrCreateAccount(msisdn) {
  const all = readAll();
  if (!all[msisdn]) {
    all[msisdn] = { pin: '1234', balance: 1000.0, transactions: [] };
    writeAll(all);
  }
  return all[msisdn];
}

function saveAccount(msisdn, account) {
  const all = readAll();
  all[msisdn] = account;
  writeAll(all);
}

module.exports = { getAccount, getOrCreateAccount, saveAccount, readAll };
