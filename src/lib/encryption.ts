import CryptoJS from 'crypto-js'

const ENCRYPTION_KEY = process.env.TOKEN_ENCRYPTION_KEY

function getEncryptionKey(): string {
  if (!ENCRYPTION_KEY) {
    // During build time, return a dummy key
    if (process.env.NEXT_PHASE === 'phase-production-build') {
      return 'dummy-key-for-build-time-only-do-not-use-in-production'
    }
    throw new Error('TOKEN_ENCRYPTION_KEY environment variable is required')
  }
  return ENCRYPTION_KEY
}

/**
 * Encrypt a token using AES-256-CBC
 * The IV is prepended to the ciphertext for storage
 */
export function encryptToken(token: string): string {
  const key = getEncryptionKey()
  
  // Generate a random IV
  const iv = CryptoJS.lib.WordArray.random(16)
  
  // Encrypt the token
  const encrypted = CryptoJS.AES.encrypt(token, key, {
    iv: iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  })
  
  // Combine IV and ciphertext: IV (16 bytes) + ciphertext
  const combined = iv.concat(encrypted.ciphertext)
  
  // Return as base64 string
  return CryptoJS.enc.Base64.stringify(combined)
}

/**
 * Decrypt a token that was encrypted with encryptToken
 * Expects the IV to be prepended to the ciphertext
 */
export function decryptToken(encryptedToken: string): string {
  const key = getEncryptionKey()
  
  // Decode from base64
  const combined = CryptoJS.enc.Base64.parse(encryptedToken)
  
  // Extract IV (first 16 bytes / 4 words in CryptoJS)
  const iv = CryptoJS.lib.WordArray.create(combined.words.slice(0, 4))
  
  // Extract ciphertext (remaining bytes)
  const ciphertext = CryptoJS.lib.WordArray.create(combined.words.slice(4))
  
  // Create cipher params
  const cipherParams = CryptoJS.lib.CipherParams.create({
    ciphertext: ciphertext,
  })
  
  // Decrypt
  const decrypted = CryptoJS.AES.decrypt(cipherParams, key, {
    iv: iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  })
  
  return decrypted.toString(CryptoJS.enc.Utf8)
}

/**
 * Hash a token using SHA-256
 * Used for token fingerprinting without storing the actual token
 */
export function hashToken(token: string): string {
  return CryptoJS.SHA256(token).toString()
}
