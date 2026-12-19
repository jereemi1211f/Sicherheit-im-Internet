'use strict';

const assert = require('node:assert/strict');
const cryptoApi = require('../assets/crypto.js');

const secret = cryptoApi.base32Encode(cryptoApi.utf8Bytes('12345678901234567890'));
assert.equal(secret, 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ');
assert.deepEqual(
  Array.from(cryptoApi.base32Decode(secret)),
  Array.from(cryptoApi.utf8Bytes('12345678901234567890'))
);

const rfcVectors = [
  [59, '94287082'],
  [1111111109, '07081804'],
  [1111111111, '14050471'],
  [1234567890, '89005924'],
  [2000000000, '69279037'],
  [20000000000, '65353130']
];
for (const [timestamp, expected] of rfcVectors) {
  assert.equal(cryptoApi.totp(secret, timestamp * 1000, 8), expected);
}

assert.equal(
  cryptoApi.bytesToHex(cryptoApi.sha1(cryptoApi.utf8Bytes('abc'))),
  'a9993e364706816aba3e25717850c26c9cd0d89d'
);
assert.equal(
  cryptoApi.bytesToHex(cryptoApi.sha256(cryptoApi.utf8Bytes('abc'))),
  'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'
);

const timestamp = 1700000000000;
const code = cryptoApi.totp(secret, timestamp);
assert.equal(code.length, 6);
assert.equal(cryptoApi.verifyTotp(secret, code, timestamp), true);
assert.equal(cryptoApi.verifyTotp(secret, '000000', timestamp), false);

const passwordData = cryptoApi.hashPassword('ein-sehr-langes-test-passwort');
const account = {
  saltHex: passwordData.saltHex,
  passwordHash: passwordData.passwordHash
};
assert.equal(cryptoApi.verifyPassword('ein-sehr-langes-test-passwort', account), true);
assert.equal(cryptoApi.verifyPassword('falsches-passwort', account), false);

const otpauth = cryptoApi.makeOtpAuthUrl({ secret, issuer: 'Test', account: 'alice' });
assert.match(otpauth, /^otpauth:\/\/totp\//);
assert.match(otpauth, /secret=GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ/);

if (globalThis.crypto?.getRandomValues) {
  const password = cryptoApi.generatePassword(32);
  assert.equal(password.length, 32);
  assert.match(password, /[A-Z]/);
  assert.match(password, /[a-z]/);
  assert.match(password, /[0-9]/);
  assert.match(password, /[^A-Za-z0-9]/);
  assert.throws(() => cryptoApi.generatePassword(16, {
    uppercase: false,
    lowercase: false,
    digits: false,
    special: false
  }));
}

console.log('Alle Krypto-, TOTP- und Generator-Tests bestanden.');
