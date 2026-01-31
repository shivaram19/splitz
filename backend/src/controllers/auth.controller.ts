import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { BaseController } from './base.controller.js';
import { userService } from '../services/index.js';
import { JWTPayload } from '../types/index.js';
import { createOTP, verifyOTP } from '../utils/otp.js';
import { sendOTPEmail } from '../utils/email.js';

const JWT_SECRET = process.env.JWT_SECRET || 'splitz-secret-key';
const JWT_EXPIRES_IN = '30d';

class AuthController extends BaseController {
  // Request OTP for registration/login
  requestOTP = this.handleAsync(async (req: Request, res: Response) => {
    const { phone, email } = req.body;

    if (!phone && !email) {
      return this.error(res, 'Phone or email is required');
    }

    // Check if phone already exists (for login flow)
    if (phone) {
      const existingUser = await userService.findByPhone(phone);
      if (existingUser && existingUser.phoneOtpVerified) {
        console.log(`📱 OTP requested for existing user: ${phone}`);
      }
    }

    // Generate OTP
    const otpData = createOTP(phone || email, { length: 6, expiryMinutes: 10 });

    // Try to send email if provided
    if (email) {
      await sendOTPEmail(email, otpData.code, 10);
    }

    console.log(`✅ OTP request successful for ${phone || email}`);

    return this.success(res, { expiresAt: otpData.expiresAt }, 'OTP sent successfully');
  });

  // Verify OTP and create session
  verifyOTPAndLogin = this.handleAsync(async (req: Request, res: Response) => {
    const { phone, email, otp, username, displayName, avatarUrl, upiId } = req.body;

    const identifier = phone || email;

    if (!identifier || !otp) {
      return this.error(res, 'Phone/Email and OTP are required');
    }

    // Verify OTP
    const isValidOTP = verifyOTP(identifier, otp);
    if (!isValidOTP) {
      return this.error(res, 'Invalid or expired OTP');
    }

    console.log(`🔑 OTP verified for ${identifier}, proceeding with auth`);

    // Check if user exists
    let user = await userService.findByPhone(phone);

    if (!user) {
      // New user - create account
      if (!username || !displayName) {
        return this.error(res, 'Username and display name required for new users');
      }

      // Check if username already exists
      const existingUsername = await userService.findByUsername(username);
      if (existingUsername) {
        return this.error(res, 'Username already taken');
      }

      console.log(`👤 Creating new user: ${phone} (${displayName})`);

      user = await userService.create({
        phone,
        email,
        username,
        displayName,
        avatarUrl: avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
        upiId,
        password: 'password', // Default password
        phoneOtpVerified: true,
        emailOtpVerified: !!email,
        lastOtpVerifiedAt: new Date(),
      });

      console.log(`✅ New user created successfully: ${user.id}`);
    } else {
      // Existing user - update OTP verification status
      user = await userService.update(user.id, {
        phoneOtpVerified: true,
        lastOtpVerifiedAt: new Date(),
      });

      console.log(`✅ Existing user verified: ${user.id}`);
    }

    // Generate JWT token
    const token = this.generateToken({ userId: user.id, phone: user.phone });

    console.log(`🎟️  JWT token generated for user: ${user.id}`);

    return this.success(res, { user, token }, 'Login successful');
  });

  // Register new user (legacy - can use OTP flow instead)
  register = this.handleAsync(async (req: Request, res: Response) => {
    const { phone, email, username, displayName, avatarUrl, upiId } = req.body;

    // Validation
    if (!phone || !username || !displayName) {
      return this.error(res, 'Phone, username, and display name are required');
    }

    // Check if phone already exists
    const existingPhone = await userService.findByPhone(phone);
    if (existingPhone) {
      return this.error(res, 'Phone number already registered');
    }

    // Check if username already exists
    const existingUsername = await userService.findByUsername(username);
    if (existingUsername) {
      return this.error(res, 'Username already taken');
    }

    console.log(`📝 Registering new user: ${phone} (${displayName})`);

    // Create user
    const user = await userService.create({
      phone,
      email,
      username,
      displayName,
      avatarUrl: avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
      upiId,
      password: 'password', // Default password
      phoneOtpVerified: false,
      emailOtpVerified: false,
    });

    // Generate token
    const token = this.generateToken({ userId: user.id, phone: user.phone });

    console.log(`✅ User registered successfully: ${user.id}`);

    return this.created(res, { user, token }, 'Registration successful');
  });

  // Login with phone (legacy - can use OTP flow instead)
  login = this.handleAsync(async (req: Request, res: Response) => {
    const { phone } = req.body;

    if (!phone) {
      return this.error(res, 'Phone number is required');
    }

    console.log(`🔐 Login attempt for phone: ${phone}`);

    const user = await userService.findByPhone(phone);
    if (!user) {
      console.log(`❌ User not found: ${phone}`);
      return this.notFound(res, 'User not found');
    }

    // Generate token
    const token = this.generateToken({ userId: user.id, phone: user.phone });

    console.log(`✅ Login successful for user: ${user.id}`);

    return this.success(res, { user, token }, 'Login successful');
  });

  // Verify token
  verifyToken = this.handleAsync(async (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return this.unauthorized(res, 'No token provided');
    }

    const token = authHeader.split(' ')[1];

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;
      const user = await userService.findById(decoded.userId);

      if (!user) {
        console.log(`❌ Token verification failed: User not found`);
        return this.unauthorized(res, 'User not found');
      }

      console.log(`✅ Token verified for user: ${user.id}`);
      return this.success(res, { user, valid: true });
    } catch (error) {
      console.log(`❌ Token verification failed:`, error);
      return this.unauthorized(res, 'Invalid token');
    }
  });

  // Helper to generate JWT
  private generateToken(payload: JWTPayload): string {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
  }
}

export const authController = new AuthController();
