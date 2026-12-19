(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.SecurityCrypto = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const SHA256_K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];

  function concatBytes(...arrays) {
    const length = arrays.reduce((sum, array) => sum + array.length, 0);
    const result = new Uint8Array(length);
    let offset = 0;
    for (const array of arrays) {
      result.set(array, offset);
      offset += array.length;
    }
    return result;
  }

  function rotl32(value, shift) {
    return (value << shift) | (value >>> (32 - shift));
  }

  function rotr32(value, shift) {
    return (value >>> shift) | (value << (32 - shift));
  }

  function sha1(bytes) {
    const bitLength = bytes.length * 8;
    const paddedLength = Math.ceil((bytes.length + 9) / 64) * 64;
    const data = new Uint8Array(paddedLength);
    data.set(bytes);
    data[bytes.length] = 0x80;
    const lengthView = new DataView(data.buffer);
    lengthView.setUint32(paddedLength - 8, Math.floor(bitLength / 0x100000000));
    lengthView.setUint32(paddedLength - 4, bitLength >>> 0);

    let h0 = 0x67452301;
    let h1 = 0xefcdab89;
    let h2 = 0x98badcfe;
    let h3 = 0x10325476;
    let h4 = 0xc3d2e1f0;
    const words = new Array(80);

    for (let offset = 0; offset < paddedLength; offset += 64) {
      for (let i = 0; i < 16; i += 1) {
        const index = offset + i * 4;
        words[i] = (data[index] << 24) | (data[index + 1] << 16) | (data[index + 2] << 8) | data[index + 3];
      }
      for (let i = 16; i < 80; i += 1) {
        words[i] = rotl32(words[i - 3] ^ words[i - 8] ^ words[i - 14] ^ words[i - 16], 1);
      }

      let a = h0;
      let b = h1;
      let c = h2;
      let d = h3;
      let e = h4;

      for (let i = 0; i < 80; i += 1) {
        let f;
        let k;
        if (i < 20) {
          f = (b & c) | ((~b) & d);
          k = 0x5a827999;
        } else if (i < 40) {
          f = b ^ c ^ d;
          k = 0x6ed9eba1;
        } else if (i < 60) {
          f = (b & c) | (b & d) | (c & d);
          k = 0x8f1bbcdc;
        } else {
          f = b ^ c ^ d;
          k = 0xca62c1d6;
        }
        const temp = (rotl32(a, 5) + f + e + k + words[i]) | 0;
        e = d;
        d = c;
        c = rotl32(b, 30);
        b = a;
        a = temp;
      }

      h0 = (h0 + a) | 0;
      h1 = (h1 + b) | 0;
      h2 = (h2 + c) | 0;
      h3 = (h3 + d) | 0;
      h4 = (h4 + e) | 0;
    }

    const result = new Uint8Array(20);
    const view = new DataView(result.buffer);
    view.setUint32(0, h0 >>> 0);
    view.setUint32(4, h1 >>> 0);
    view.setUint32(8, h2 >>> 0);
    view.setUint32(12, h3 >>> 0);
    view.setUint32(16, h4 >>> 0);
    return result;
  }

  function hmacSha1(key, message) {
    const normalizedKey = key.length > 64 ? sha1(key) : key;
    const innerPad = new Uint8Array(64);
    const outerPad = new Uint8Array(64);
    for (let i = 0; i < 64; i += 1) {
      const value = normalizedKey[i] || 0;
      innerPad[i] = value ^ 0x36;
      outerPad[i] = value ^ 0x5c;
    }
    return sha1(concatBytes(outerPad, sha1(concatBytes(innerPad, message))));
  }

  function sha256(bytes) {
    const bitLength = bytes.length * 8;
    const paddedLength = Math.ceil((bytes.length + 9) / 64) * 64;
    const data = new Uint8Array(paddedLength);
    data.set(bytes);
    data[bytes.length] = 0x80;
    const lengthView = new DataView(data.buffer);
    lengthView.setUint32(paddedLength - 8, Math.floor(bitLength / 0x100000000));
    lengthView.setUint32(paddedLength - 4, bitLength >>> 0);

    const hash = [
      0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
      0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
    ];
    const words = new Array(64);

    for (let offset = 0; offset < paddedLength; offset += 64) {
      const view = new DataView(data.buffer, offset, 64);
      for (let i = 0; i < 16; i += 1) {
        words[i] = view.getUint32(i * 4);
      }
      for (let i = 16; i < 64; i += 1) {
        const s0 = rotr32(words[i - 15], 7) ^ rotr32(words[i - 15], 18) ^ (words[i - 15] >>> 3);
        const s1 = rotr32(words[i - 2], 17) ^ rotr32(words[i - 2], 19) ^ (words[i - 2] >>> 10);
        words[i] = (words[i - 16] + s0 + words[i - 7] + s1) | 0;
      }

      let a = hash[0];
      let b = hash[1];
      let c = hash[2];
      let d = hash[3];
      let e = hash[4];
      let f = hash[5];
      let g = hash[6];
      let h = hash[7];

      for (let i = 0; i < 64; i += 1) {
        const sum1 = rotr32(e, 6) ^ rotr32(e, 11) ^ rotr32(e, 25);
        const choice = (e & f) ^ ((~e) & g);
        const temp1 = (h + sum1 + choice + SHA256_K[i] + words[i]) | 0;
        const sum0 = rotr32(a, 2) ^ rotr32(a, 13) ^ rotr32(a, 22);
        const majority = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (sum0 + majority) | 0;
        h = g;
        g = f;
        f = e;
        e = (d + temp1) | 0;
        d = c;
        c = b;
        b = a;
        a = (temp1 + temp2) | 0;
      }

      hash[0] = (hash[0] + a) | 0;
      hash[1] = (hash[1] + b) | 0;
      hash[2] = (hash[2] + c) | 0;
      hash[3] = (hash[3] + d) | 0;
      hash[4] = (hash[4] + e) | 0;
      hash[5] = (hash[5] + f) | 0;
      hash[6] = (hash[6] + g) | 0;
      hash[7] = (hash[7] + h) | 0;
    }

    const result = new Uint8Array(32);
    const resultView = new DataView(result.buffer);
    for (let i = 0; i < hash.length; i += 1) {
      resultView.setUint32(i * 4, hash[i] >>> 0);
    }
    return result;
  }

  function utf8Bytes(value) {
    return new TextEncoder().encode(value);
  }

  function bytesToHex(bytes) {
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  }

  function hexToBytes(hex) {
    if (!/^(?:[0-9a-fA-F]{2})+$/.test(hex)) {
      throw new Error('Ungültiger Hex-Wert.');
    }
    const result = new Uint8Array(hex.length / 2);
    for (let i = 0; i < result.length; i += 1) {
      result[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    }
    return result;
  }

  function base32Decode(input) {
    const normalized = String(input).toUpperCase().replace(/[^A-Z2-7]/g, '');
    if (!normalized) {
      throw new Error('Der Base32-Schlüssel ist leer.');
    }
    const output = [];
    let buffer = 0;
    let bitsLeft = 0;
    for (const character of normalized) {
      const value = BASE32_ALPHABET.indexOf(character);
      if (value === -1) {
        continue;
      }
      buffer = (buffer << 5) | value;
      bitsLeft += 5;
      if (bitsLeft >= 8) {
        bitsLeft -= 8;
        output.push((buffer >>> bitsLeft) & 0xff);
        buffer &= (1 << bitsLeft) - 1;
      }
    }
    return new Uint8Array(output);
  }

  function base32Encode(bytes) {
    let output = '';
    let buffer = 0;
    let bitsLeft = 0;
    for (const byte of bytes) {
      buffer = (buffer << 8) | byte;
      bitsLeft += 8;
      while (bitsLeft >= 5) {
        bitsLeft -= 5;
        output += BASE32_ALPHABET[(buffer >>> bitsLeft) & 31];
        buffer &= (1 << bitsLeft) - 1;
      }
    }
    if (bitsLeft > 0) {
      output += BASE32_ALPHABET[(buffer << (5 - bitsLeft)) & 31];
    }
    return output;
  }

  function randomBytes(length) {
    if (!globalThis.crypto || typeof globalThis.crypto.getRandomValues !== 'function') {
      throw new Error('Ein sicherer Zufallsgenerator ist in diesem Browser nicht verfügbar.');
    }
    const bytes = new Uint8Array(length);
    globalThis.crypto.getRandomValues(bytes);
    return bytes;
  }

  function randomInt(max) {
    if (!globalThis.crypto || typeof globalThis.crypto.getRandomValues !== 'function') {
      throw new Error('Ein sicherer Zufallsgenerator ist in diesem Browser nicht verfügbar.');
    }
    if (!Number.isInteger(max) || max <= 0 || max > 0x100000000) {
      throw new Error('Ungültiger Zufallsbereich.');
    }
    const range = 0x100000000;
    const limit = range - (range % max);
    const buffer = new Uint32Array(1);
    do {
      globalThis.crypto.getRandomValues(buffer);
    } while (buffer[0] >= limit);
    return buffer[0] % max;
  }

  function randomBase32(length = 32) {
    const byteLength = Math.ceil((length * 5) / 8);
    return base32Encode(randomBytes(byteLength)).slice(0, length);
  }

  function totpAtCounter(secret, counter, digits = 6) {
    const key = base32Decode(secret);
    const message = new Uint8Array(8);
    const view = new DataView(message.buffer);
    view.setUint32(0, Math.floor(counter / 0x100000000));
    view.setUint32(4, counter >>> 0);
    const hash = hmacSha1(key, message);
    const offset = hash[hash.length - 1] & 0x0f;
    const binary = (
      ((hash[offset] & 0x7f) << 24) |
      ((hash[offset + 1] & 0xff) << 16) |
      ((hash[offset + 2] & 0xff) << 8) |
      (hash[offset + 3] & 0xff)
    ) >>> 0;
    return String(binary % (10 ** digits)).padStart(digits, '0');
  }

  function totp(secret, timestamp = Date.now(), digits = 6, period = 30) {
    const counter = Math.floor(timestamp / 1000 / period);
    return totpAtCounter(secret, counter, digits);
  }

  function verifyTotp(secret, code, timestamp = Date.now(), period = 30, digits = 6, windowSteps = 1) {
    const normalizedCode = String(code).replace(/[\s-]/g, '');
    const counter = Math.floor(timestamp / 1000 / period);
    for (let offset = -windowSteps; offset <= windowSteps; offset += 1) {
      if (totpAtCounter(secret, counter + offset, digits) === normalizedCode) {
        return true;
      }
    }
    return false;
  }

  function totpRemaining(timestamp = Date.now(), period = 30) {
    return period - (Math.floor(timestamp / 1000) % period);
  }

  function makeOtpAuthUrl({ secret, issuer = 'Sicherheit Demo', account = 'demo' }) {
    const label = `${issuer}:${account}`;
    const parameters = new URLSearchParams({
      secret,
      issuer,
      algorithm: 'SHA1',
      digits: '6',
      period: '30'
    });
    return `otpauth://totp/${encodeURIComponent(label)}?${parameters.toString()}`;
  }

  function passwordHash(password, salt) {
    return bytesToHex(sha256(concatBytes(salt, utf8Bytes(password))));
  }

  function hashPassword(password) {
    const salt = randomBytes(16);
    return {
      saltHex: bytesToHex(salt),
      passwordHash: passwordHash(password, salt)
    };
  }

  function verifyPassword(password, account) {
    const salt = hexToBytes(account.saltHex);
    return passwordHash(password, salt) === account.passwordHash;
  }

  function generatePassword(length = 16, options = {}) {
    const sets = [];
    if (options.uppercase !== false) sets.push('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
    if (options.lowercase !== false) sets.push('abcdefghijklmnopqrstuvwxyz');
    if (options.digits !== false) sets.push('0123456789');
    if (options.special !== false) sets.push('!@#$%^&*()_+-=[]{};:,.<>?');
    if (sets.length === 0) {
      throw new Error('Mindestens eine Zeichenart muss ausgewählt sein.');
    }
    const targetLength = Math.max(1, Math.floor(length));
    const pool = sets.join('');
    const characters = [];

    if (targetLength >= sets.length) {
      for (const set of sets) {
        characters.push(set[randomInt(set.length)]);
      }
      while (characters.length < targetLength) {
        characters.push(pool[randomInt(pool.length)]);
      }
      for (let i = characters.length - 1; i > 0; i -= 1) {
        const j = randomInt(i + 1);
        [characters[i], characters[j]] = [characters[j], characters[i]];
      }
    } else {
      while (characters.length < targetLength) {
        characters.push(pool[randomInt(pool.length)]);
      }
    }
    return characters.join('');
  }

  return {
    base32Decode,
    base32Encode,
    generatePassword,
    hashPassword,
    makeOtpAuthUrl,
    randomBase32,
    randomBytes,
    sha1,
    sha256,
    totp,
    totpAtCounter,
    totpRemaining,
    utf8Bytes,
    verifyPassword,
    verifyTotp,
    bytesToHex,
    hexToBytes
  };
});
