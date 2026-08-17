"""
DEMO: How AES-256-GCM encryption works in DigitalWill
Run this to show during presentation
"""
import os, base64
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

# Your AES key from .env (same for all users - server-side model)
key = bytes.fromhex('a1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef123456')
aesgcm = AESGCM(key)

print("=" * 60)
print("  HOW AES-256-GCM ENCRYPTION WORKS IN DIGITALWILL")
print("=" * 60)

# === EXAMPLE: User stores a password ===
plaintext = "Netflix Password: demo@123"
print(f'\n[INPUT] User types: "{plaintext}"')
print(f"[INPUT] Length: {len(plaintext)} characters\n")

# Encrypt FIRST time
nonce1 = os.urandom(12)  # Random 12 bytes - DIFFERENT every time
ct1 = aesgcm.encrypt(nonce1, plaintext.encode(), None)
stored1 = base64.b64encode(nonce1 + ct1).decode()

print("--- Encryption Attempt #1 ---")
print(f"  Nonce (random): {nonce1.hex()}")
print(f"  Stored in DB:   {stored1}")
print(f"  DB sees:        {len(stored1)} chars of unreadable text")

# Encrypt SAME text AGAIN
nonce2 = os.urandom(12)  # NEW random nonce
ct2 = aesgcm.encrypt(nonce2, plaintext.encode(), None)
stored2 = base64.b64encode(nonce2 + ct2).decode()

print(f"\n--- Encryption Attempt #2 (SAME input: 'demo@123') ---")
print(f"  Nonce (random): {nonce2.hex()}")
print(f"  Stored in DB:   {stored2}")

print(f"\n{'='*60}")
print(f"  SAME PASSWORD --> DIFFERENT ENCRYPTED OUTPUT")
print(f"  Are they equal? {stored1 == stored2}  (NEVER!)")
print(f"{'='*60}")

# Decrypt both
raw1 = base64.b64decode(stored1)
decrypted1 = aesgcm.decrypt(raw1[:12], raw1[12:], None).decode()

raw2 = base64.b64decode(stored2)
decrypted2 = aesgcm.decrypt(raw2[:12], raw2[12:], None).decode()

print(f"\n--- DECRYPTION (with correct key) ---")
print(f'  Decrypt #1: "{decrypted1}"')
print(f'  Decrypt #2: "{decrypted2}"')
print(f"  Both return the original! ✓")

# Try wrong key
print(f"\n--- WHAT HAPPENS WITH WRONG KEY? ---")
wrong_key = os.urandom(32)
wrong_aesgcm = AESGCM(wrong_key)
try:
    wrong_aesgcm.decrypt(raw1[:12], raw1[12:], None)
    print("  Decrypted (this should never happen)")
except Exception as e:
    print(f"  ERROR: {e}")
    print("  --> Without the exact key, data is UNRECOVERABLE")

print(f"\n{'='*60}")
print("  SUMMARY FOR PRESENTATION:")
print("="*60)
print("""
  1. User types: "demo@123"
  2. System generates random 12-byte NONCE
  3. AES-256-GCM encrypts: plaintext + nonce + key → ciphertext
  4. Stores in DB: base64(nonce + ciphertext)
  5. Even if 2 users store "demo@123" → DB entries are DIFFERENT
  6. Without the 256-bit key → mathematically impossible to reverse
  7. Key length: 256 bits = 2^256 combinations to brute force
     That's more than atoms in the observable universe
""")
