import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { AuthService } from './auth.service';
import { LoginDto, RefreshDto, RegisterDto, TwoFaVerifyDto, Enable2faDto } from './dto';
import { JwtAuthGuard, Public } from './guards';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private auth: AuthService,
    @InjectRepository(User) private usersRepo: Repository<User>,
  ) {}

  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Register a new user account' })
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }

  @Public()
  @Post('login')
  @ApiOperation({ summary: 'Login — returns tokens or requires_2fa flag' })
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  @Public()
  @Post('refresh')
  @ApiOperation({ summary: 'Exchange refresh token for a new access token' })
  refresh(@Body() dto: RefreshDto) {
    return this.auth.refresh(dto.refresh);
  }

  // ── 2FA endpoints ──────────────────────────────────────────────

  @Public()
  @Post('2fa/verify')
  @ApiOperation({ summary: 'Verify TOTP code after login (2FA step)' })
  verify2fa(@Body() dto: TwoFaVerifyDto) {
    return this.auth.verify2fa(dto.username, dto.code);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('2fa/setup')
  @ApiOperation({ summary: 'Generate a TOTP secret — scan QR with Google Authenticator' })
  setup2fa(@Req() req: { user: User }) {
    return this.auth.setup2fa(req.user.id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('2fa/enable')
  @ApiOperation({ summary: 'Confirm TOTP code to activate 2FA on account' })
  enable2fa(@Req() req: { user: User }, @Body() dto: Enable2faDto) {
    return this.auth.enable2fa(req.user.id, dto.code);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete('2fa/disable')
  @ApiOperation({ summary: 'Disable 2FA on account' })
  disable2fa(@Req() req: { user: User }) {
    return this.auth.disable2fa(req.user.id);
  }
}

@ApiTags('profile')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('profile')
export class ProfileController {
  constructor(@InjectRepository(User) private usersRepo: Repository<User>) {}

  @Get()
  @ApiOperation({ summary: "Get current user's profile" })
  getProfile(@Req() req: { user: User }) {
    const u = req.user;
    return {
      id: u.id,
      username: u.username,
      email: u.email,
      first_name: u.firstName,
      last_name: u.lastName,
      phone: u.phone,
      role: u.role,
      is_2fa_enabled: u.is2faEnabled,
    };
  }

  @Patch()
  @ApiOperation({ summary: 'Update profile fields (first_name, last_name, phone, email)' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        first_name: { type: 'string' },
        last_name: { type: 'string' },
        phone: { type: 'string' },
        email: { type: 'string' },
      },
    },
  })
  async updateProfile(
    @Req() req: { user: User },
    @Body() body: { first_name?: string; last_name?: string; phone?: string; email?: string },
  ) {
    await this.usersRepo.update(req.user.id, {
      firstName: body.first_name,
      lastName: body.last_name,
      phone: body.phone,
      email: body.email,
    });
    return this.getProfile(req);
  }
}
