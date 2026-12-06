export const ALLOWED_PHONES = ['+917350170707', '+918767839834'] as const;

export const ACCESS_RESTRICTED_MESSAGE =
  'Access Restricted: This app is private and only authorized for registered members. / प्रवेश प्रतिबंधित: हे अ‍ॅप खाजगी असून केवळ नोंदणीकृत सदस्यांसाठीच मर्यादित आहे.';

const AUTH_SALT_PREFIX = 'mpsc-2026-auth-v1';

const FIXED_CREDENTIAL_HASHES: Record<string, string> = {
  '+917350170707': '7fe341fc7c1fc8462552d0baf543cd7eb9725f4bbfbca58bee67f6035163e195',
  '+918767839834': 'c36afcdf9a2e2ed5b78a7671b8e4a0c6ee3aa6fb7976dd5a69dab2f13e78c11d',
};

const PHONE_HASH_PREFIX = 'mpsc-phone-v1';

const PHONE_HASH_TO_ID: Record<string, number> = {
  ad1826b6551468d0fa7c1122bca45c32c60877c230cfb00a2602b62926033727: 1,
  '2bbadaf89b58c899a614161570444b230c5217aca13f4919e67977155a9b8f77': 2,
};

const DEFAULT_MEMBER_NAMES: Record<number, string> = {
  1: 'Kartik Sangle',
  2: 'Yash Gangurde',
};

const K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];

function rotr(value: number, bits: number): number {
  return (value >>> bits) | (value << (32 - bits));
}

export function sha256Hex(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;

  const highBits = Math.floor(bitLen / 0x100000000);
  const lowBits = bitLen >>> 0;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, highBits, false);
  view.setUint32(paddedLen - 4, lowBits, false);

  const H = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ];
  const W = new Uint32Array(64);

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      W[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(W[i - 15], 7) ^ rotr(W[i - 15], 18) ^ (W[i - 15] >>> 3);
      const s1 = rotr(W[i - 2], 17) ^ rotr(W[i - 2], 19) ^ (W[i - 2] >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
    }

    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    H[0] = (H[0] + a) >>> 0;
    H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0;
    H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0;
    H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0;
    H[7] = (H[7] + h) >>> 0;
  }

  return H.map((v) => v.toString(16).padStart(8, '0')).join('');
}

export function isPhoneWhitelisted(normalizedPhone: string): boolean {
  return (ALLOWED_PHONES as readonly string[]).includes(normalizedPhone);
}

export function verifyFixedCredential(normalizedPhone: string, password: string): boolean {
  const expected = FIXED_CREDENTIAL_HASHES[normalizedPhone];
  if (!expected || !password) return false;
  const candidate = sha256Hex(`${AUTH_SALT_PREFIX}:${normalizedPhone}:${password}`);
  if (candidate.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= candidate.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}

export function getWhitelistedMemberId(normalizedPhone: string): number | null {
  if (!normalizedPhone) return null;
  const h = sha256Hex(`${PHONE_HASH_PREFIX}:${normalizedPhone}`);
  return PHONE_HASH_TO_ID[h] ?? null;
}

export function getDefaultDisplayName(normalizedPhone: string): string {
  const id = getWhitelistedMemberId(normalizedPhone);
  return id ? DEFAULT_MEMBER_NAMES[id] ?? 'MPSC Aspirant' : 'MPSC Aspirant';
}
