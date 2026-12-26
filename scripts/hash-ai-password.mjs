#!/usr/bin/env node
/**
 * Generate a scrypt hash for AI_ACCESS_PASSWORD_HASH.
 * Usage: npm run hash-password -- "password-anda"
 */
import { randomBytes, scryptSync } from "node:crypto";

const password = process.argv[2] ?? "";

if (!password) {
  console.error('Pemakaian: npm run hash-password -- "password-anda"');
  process.exit(1);
}

if (password.length < 12) {
  console.error("Password terlalu pendek. Gunakan minimal 12 karakter (disarankan 16+ atau frasa acak).");
  process.exit(1);
}

if (password.length > 256) {
  console.error("Password terlalu panjang (maksimal 256 karakter).");
  process.exit(1);
}

const salt = randomBytes(16);
const hash = scryptSync(password, salt, 64);

process.stdout.write(`scrypt:${salt.toString("hex")}:${hash.toString("hex")}\n`);
console.error("Salin baris di atas ke environment variable AI_ACCESS_PASSWORD_HASH. Jangan simpan password aslinya di repo.");
