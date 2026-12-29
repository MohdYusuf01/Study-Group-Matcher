import User from '../../models/User.js';
import {
  generateAccessToken,
  generateRefreshToken,
  generateRandomToken,
  hashToken,
  verifyRefreshToken,
} from '../../utils/token.js';
import { sendVerificationEmail, sendPasswordResetEmail } from '../../utils/email.js';

class AuthService {
  /**
   * Register a new user
   */
  async register({ name, email, password }) {
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      const error = new Error('An account with this email already exists');
      error.statusCode = 400;
      throw error;
    }

    // Generate verification token
    const verificationToken = generateRandomToken();
    const hashedToken = hashToken(verificationToken);

    // Auto-verify in development to avoid SMTP hassle
    const isDev = process.env.NODE_ENV === 'development';

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      verificationToken: hashedToken,
      verificationTokenExpires: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      isVerified: isDev, // Auto-verify in dev
    });

    // Send verification email (ignore errors if SMTP is not configured)
    try {
      if (!isDev) {
        await sendVerificationEmail(email, verificationToken);
      } else {
        console.log(`[DEV MODE] Verification bypass. Mock verification link: http://localhost:5173/verify-email?token=${verificationToken}`);
      }
    } catch (error) {
      console.log('Failed to send verification email (likely invalid SMTP config). Skipping for development.');
    }

    // Generate tokens
    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        avatar: user.avatar,
      },
      accessToken,
      refreshToken,
    };
  }

  /**
   * Login with email and password
   */
  async login({ email, password }) {
    // Find user and include password field
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      const error = new Error('Invalid email or password');
      error.statusCode = 401;
      throw error;
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      const error = new Error('Invalid email or password');
      error.statusCode = 401;
      throw error;
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    // Generate tokens
    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        avatar: user.avatar,
      },
      accessToken,
      refreshToken,
    };
  }

  /**
   * Verify email with token
   */
  async verifyEmail(token) {
    const hashedToken = hashToken(token);

    const user = await User.findOne({
      verificationToken: hashedToken,
      verificationTokenExpires: { $gt: Date.now() },
    });

    if (!user) {
      const error = new Error('Invalid or expired verification token');
      error.statusCode = 400;
      throw error;
    }

    user.isVerified = true;
    user.verificationToken = undefined;
    user.verificationTokenExpires = undefined;
    await user.save({ validateBeforeSave: false });

    return { message: 'Email verified successfully' };
  }

  /**
   * Forgot password — send reset email
   */
  async forgotPassword(email) {
    const user = await User.findOne({ email });

    // Don't reveal if user exists
    if (!user) {
      return { message: 'If an account with that email exists, a reset link has been sent.' };
    }

    // Generate reset token
    const resetToken = generateRandomToken();
    const hashedToken = hashToken(resetToken);

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await user.save({ validateBeforeSave: false });

    // Send reset email
    await sendPasswordResetEmail(email, resetToken);

    return { message: 'If an account with that email exists, a reset link has been sent.' };
  }

  /**
   * Reset password with token
   */
  async resetPassword(token, newPassword) {
    const hashedToken = hashToken(token);

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      const error = new Error('Invalid or expired reset token');
      error.statusCode = 400;
      throw error;
    }

    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    return { message: 'Password reset successful' };
  }

  /**
   * Refresh access token
   */
  async refreshToken(token) {
    const decoded = verifyRefreshToken(token);

    const user = await User.findById(decoded.id);
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 401;
      throw error;
    }

    const accessToken = generateAccessToken(user._id);

    return { accessToken };
  }

  /**
   * Handle Google OAuth login/register
   */
  async googleAuth({ googleId, email, name, avatar }) {
    let user = await User.findOne({ googleId });

    if (!user) {
      // Check if user exists with same email
      user = await User.findOne({ email });

      if (user) {
        // Link Google account to existing user
        user.googleId = googleId;
        user.isVerified = true;
        if (avatar && !user.avatar) user.avatar = avatar;
        await user.save({ validateBeforeSave: false });
      } else {
        // Create new user
        user = await User.create({
          name,
          email,
          googleId,
          avatar,
          isVerified: true,
        });
      }
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        avatar: user.avatar,
      },
      accessToken,
      refreshToken,
    };
  }
}

export default new AuthService();
