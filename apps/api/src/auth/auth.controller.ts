import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';

class LoginDto {
  email!: string;
  password!: string;
}

class RequestUnlockDto {
  email!: string;
}

class UnlockDto {
  email!: string;
  code!: string;
}

@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Post('login')
  async login(@Body() dto: LoginDto) {
    return this.auth.login(dto.email, dto.password);
  }

  @Post('request-unlock')
  async requestUnlock(@Body() dto: RequestUnlockDto) {
    return this.auth.requestUnlock(dto.email);
  }

  @Post('unlock')
  async unlock(@Body() dto: UnlockDto) {
    return this.auth.unlock(dto.email, dto.code);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@Req() req: { user: { id: string; email: string; name: string; role: string } }) {
    return req.user;
  }
}
