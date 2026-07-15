import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service';
import { sendEmail } from '../common/mailer';
import {
  RegisterDto,
  LoginDto,
  VerifyOtpDto,
  ResendOtpDto,
  ForgotPasswordDto,
  ResetPasswordDto,
} from './dto/auth.dto';

const OTP_TTL_MS = 2 * 60 * 1000; // 2 minutes, matches the frontend timer
const RESET_TTL_MS = 10 * 60 * 1000; // 10 minutes

function generateSixDigitCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.usersService.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('An account with this email already exists');
    }
    const hashed = await bcrypt.hash(dto.password, 10);
    const otp = generateSixDigitCode();
    const otpCodeHash = await bcrypt.hash(otp, 10);

    await this.usersService.create({
      email: dto.email,
      password: hashed,
      name: dto.name,
      isVerified: false,
      otpCodeHash,
      otpExpiresAt: new Date(Date.now() + OTP_TTL_MS),
    });

    await sendEmail(
      dto.email,
      'Verify your Smart Ledger email',
      `<p>Hi ${dto.name},</p><p>Your Smart Ledger verification code is:</p><h2 style="letter-spacing:4px">${otp}</h2><p>This code expires in 2 minutes.</p>`,
      `Email verification OTP for ${dto.email}: ${otp} (valid 2 minutes)`,
    );

    return { requiresVerification: true, email: dto.email };
  }

  async verifyOtp(dto: VerifyOtpDto) {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user || !user.otpCodeHash || !user.otpExpiresAt) {
      throw new BadRequestException('No pending verification for this email');
    }
    if (user.otpExpiresAt.getTime() < Date.now()) {
      throw new BadRequestException('This code has expired. Please request a new one.');
    }
    const valid = await bcrypt.compare(dto.otp, user.otpCodeHash);
    if (!valid) throw new BadRequestException('Incorrect verification code');

    const updated = await this.usersService.update(user.id, {
      isVerified: true,
      otpCodeHash: null,
      otpExpiresAt: null,
    });
    return this.buildResponse(updated.id, updated.email, updated.name);
  }

  async resendOtp(dto: ResendOtpDto) {
    const user = await this.usersService.findByEmail(dto.email);
    // Don't reveal whether the account exists.
    if (!user || user.isVerified) return { sent: true };

    const otp = generateSixDigitCode();
    const otpCodeHash = await bcrypt.hash(otp, 10);
    await this.usersService.update(user.id, {
      otpCodeHash,
      otpExpiresAt: new Date(Date.now() + OTP_TTL_MS),
    });

    await sendEmail(
      dto.email,
      'Your new Smart Ledger verification code',
      `<p>Your new verification code is:</p><h2 style="letter-spacing:4px">${otp}</h2><p>This code expires in 2 minutes.</p>`,
      `New verification OTP for ${dto.email}: ${otp} (valid 2 minutes)`,
    );
    return { sent: true };
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) throw new UnauthorizedException('Invalid email or password');
    const valid = await bcrypt.compare(dto.password, user.password);
    if (!valid) throw new UnauthorizedException('Invalid email or password');

    if (!user.isVerified) {
      // Give them a fresh OTP right away so the frontend can send them
      // straight to the verify screen with a working code waiting.
      await this.resendOtp({ email: user.email });
      throw new UnauthorizedException('EMAIL_NOT_VERIFIED');
    }

    return this.buildResponse(user.id, user.email, user.name);
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.usersService.findByEmail(dto.email);
    // Always respond the same way whether or not the account exists, so
    // this endpoint can't be used to enumerate registered emails.
    if (!user) return { sent: true };

    const code = generateSixDigitCode();
    const resetCodeHash = await bcrypt.hash(code, 10);
    await this.usersService.update(user.id, {
      resetCodeHash,
      resetExpiresAt: new Date(Date.now() + RESET_TTL_MS),
    });

    await sendEmail(
      dto.email,
      'Reset your Smart Ledger password',
      `<p>Your password reset code is:</p><h2 style="letter-spacing:4px">${code}</h2><p>This code expires in 10 minutes. If you didn't request this, you can ignore this email.</p>`,
      `Password reset code for ${dto.email}: ${code} (valid 10 minutes)`,
    );
    return { sent: true };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user || !user.resetCodeHash || !user.resetExpiresAt) {
      throw new NotFoundException('No password reset was requested for this email');
    }
    if (user.resetExpiresAt.getTime() < Date.now()) {
      throw new BadRequestException('This reset code has expired. Please request a new one.');
    }
    const valid = await bcrypt.compare(dto.code, user.resetCodeHash);
    if (!valid) throw new BadRequestException('Incorrect reset code');

    const hashed = await bcrypt.hash(dto.newPassword, 10);
    await this.usersService.update(user.id, {
      password: hashed,
      resetCodeHash: null,
      resetExpiresAt: null,
    });
    return { success: true };
  }

  private buildResponse(id: string, email: string, name: string) {
    const token = this.jwtService.sign({ sub: id, email });
    return { accessToken: token, user: { id, email, name } };
  }
}
