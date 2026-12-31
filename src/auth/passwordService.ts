/**
 * Demo-only deterministic salted hash helper so plaintext passwords are never stored in localStorage.
 * NOTE: Client-side hashing is strictly for frontend demonstration.
 * Production deployments must hash and verify passwords on the server (bcrypt/scrypt/Argon2).
 */
export function hashDemoPassword(password: string, salt: string): string {
  const input = `${salt}::ujjain-puja-v1::${password}`;
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const part1 = (h2 >>> 0).toString(16).padStart(8, '0');
  const part2 = (h1 >>> 0).toString(16).padStart(8, '0');
  // Second mixing pass for longer demo digest
  let h3 = 0x9e3779b9 ^ h1;
  let h4 = 0x85ebca6b ^ h2;
  for (let i = input.length - 1; i >= 0; i--) {
    const ch = input.charCodeAt(i);
    h3 = Math.imul(h3 ^ ch, 2246822519);
    h4 = Math.imul(h4 ^ ch, 3266489917);
  }
  const part3 = (h3 >>> 0).toString(16).padStart(8, '0');
  const part4 = (h4 >>> 0).toString(16).padStart(8, '0');
  return `demo_s256_${part1}${part2}${part3}${part4}`;
}

export function generateSalt(seed?: string): string {
  if (seed) return `slt_${seed}`;
  return `slt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function verifyDemoPassword(password: string, salt: string, expectedHash: string): boolean {
  const actual = hashDemoPassword(password, salt);
  if (actual.length !== expectedHash.length) return false;
  let diff = 0;
  for (let i = 0; i < actual.length; i++) {
    diff |= actual.charCodeAt(i) ^ expectedHash.charCodeAt(i);
  }
  return diff === 0;
}
