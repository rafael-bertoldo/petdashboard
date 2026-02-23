import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';

const MAX_ATTEMPTS = 3;
const UNLOCK_CODE_EXPIRES_MINUTES = 15;

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private mail: MailService,
  ) {}

  async login(email: string, password: string) {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user || !user.active) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (user.lockedAt) {
      throw new ForbiddenException('Account locked. Request an unblock code.');
    }

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      const attempts = (user.failedLoginAttempts ?? 0) + 1;
      const updates: { failedLoginAttempts: number; lockedAt?: Date } = {
        failedLoginAttempts: attempts,
      };
      if (attempts >= MAX_ATTEMPTS) {
        updates.lockedAt = new Date();
      }
      await this.prisma.user.update({
        where: { id: user.id },
        data: updates,
      });
      throw new UnauthorizedException('Invalid credentials');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: 0,
        lockedAt: null,
        unlockCode: null,
        unlockCodeExpiresAt: null,
      },
    });

    const payload = { sub: user.id, email: user.email, role: user.role };
    return {
      access_token: this.jwt.sign(payload),
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
    };
  }

  async requestUnlock(email: string): Promise<{ message: string }> {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user || !user.lockedAt) {
      return { message: 'If this email is registered and locked, you will receive an unblock code.' };
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + UNLOCK_CODE_EXPIRES_MINUTES);

    await this.prisma.user.update({
      where: { id: user.id },
      data: { unlockCode: code, unlockCodeExpiresAt: expiresAt },
    });

    await this.mail.sendUnlockCode(user.email, code);

    return { message: 'If this email is registered and locked, you will receive an unblock code.' };
  }

  async unlock(email: string, code: string): Promise<{ message: string }> {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user || !user.lockedAt) {
      throw new UnauthorizedException('Invalid or expired code.');
    }

    if (user.unlockCode !== code.trim()) {
      throw new UnauthorizedException('Invalid or expired code.');
    }

    if (
      !user.unlockCodeExpiresAt ||
      user.unlockCodeExpiresAt < new Date()
    ) {
      throw new UnauthorizedException('Invalid or expired code.');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: 0,
        lockedAt: null,
        unlockCode: null,
        unlockCodeExpiresAt: null,
      },
    });

    return { message: 'Account unlocked. You can sign in again.' };
  }
}
