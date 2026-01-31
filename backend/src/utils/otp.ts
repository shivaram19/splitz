/**
 * OTP (One-Time Password) Utility Module
 * Generates random OTP codes and manages OTP verification
 */

interface OTPConfig {
  length?: number;
  expiryMinutes?: number;
}

interface OTPData {
  code: string;
  expiresAt: Date;
  attempts: number;
  maxAttempts: number;
}

// In-memory OTP storage (in production, use Redis or database)
const otpStore = new Map<string, OTPData>();

/**
 * Generate a random OTP code
 * @param length - Length of OTP (default: 6)
 * @returns Random OTP string
 */
export function generateOTP(length: number = 6): string {
  const digits = '0123456789';
  let otp = '';

  for (let i = 0; i < length; i++) {
    otp += digits.charAt(Math.floor(Math.random() * 10));
  }

  return otp;
}

/**
 * Create and store OTP for a phone/email
 * @param identifier - Phone number or email
 * @param config - OTP configuration
 * @returns Generated OTP code
 */
export function createOTP(
  identifier: string,
  config: OTPConfig = {}
): { code: string; expiresAt: Date } {
  const { length = 6, expiryMinutes = 10 } = config;

  const code = generateOTP(length);
  const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);

  otpStore.set(identifier, {
    code,
    expiresAt,
    attempts: 0,
    maxAttempts: 5,
  });

  // Log OTP for development
  console.log(`🔐 OTP Generated for ${identifier}: ${code} (Expires: ${expiresAt.toISOString()})`);

  return { code, expiresAt };
}

/**
 * Verify OTP code
 * @param identifier - Phone number or email
 * @param code - OTP code to verify
 * @returns true if valid, false otherwise
 */
export function verifyOTP(identifier: string, code: string): boolean {
  const otpData = otpStore.get(identifier);

  if (!otpData) {
    console.log(`❌ OTP verification failed for ${identifier}: No OTP found`);
    return false;
  }

  // Check if OTP has expired
  if (new Date() > otpData.expiresAt) {
    otpStore.delete(identifier);
    console.log(`❌ OTP verification failed for ${identifier}: OTP expired`);
    return false;
  }

  // Check attempt limit
  if (otpData.attempts >= otpData.maxAttempts) {
    otpStore.delete(identifier);
    console.log(`❌ OTP verification failed for ${identifier}: Max attempts exceeded`);
    return false;
  }

  // Verify code
  if (otpData.code !== code) {
    otpData.attempts++;
    console.log(
      `❌ OTP verification failed for ${identifier}: Invalid code (Attempt ${otpData.attempts}/${otpData.maxAttempts})`
    );
    return false;
  }

  // OTP verified successfully
  otpStore.delete(identifier);
  console.log(`✅ OTP verified successfully for ${identifier}`);

  return true;
}

/**
 * Get OTP data (for testing/debugging)
 * @param identifier - Phone number or email
 * @returns OTP data or null
 */
export function getOTPData(identifier: string): OTPData | null {
  return otpStore.get(identifier) || null;
}

/**
 * Clear OTP (manually)
 * @param identifier - Phone number or email
 */
export function clearOTP(identifier: string): void {
  otpStore.delete(identifier);
  console.log(`🗑️  OTP cleared for ${identifier}`);
}

/**
 * Clear all OTPs (for testing/cleanup)
 */
export function clearAllOTPs(): void {
  otpStore.clear();
  console.log(`🗑️  All OTPs cleared`);
}
