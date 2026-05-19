import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { authenticator } from 'otplib';
import { Repository } from 'typeorm';
import { Cart } from '../entities/cart.entity';
import { User, UserRole } from '../entities/user.entity';
import { LoginDto, RegisterDto } from './dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private usersRepo: Repository<User>,
    @InjectRepository(Cart) private cartRepo: Repository<Cart>,
    private jwt: JwtService,
  ) {}

  private sanitize(user: User) {
    const { password, totpSecret, ...rest } = user as any;
    return {
      ...rest,
      is_2fa_enabled: user.is2faEnabled,
      first_name: user.firstName,
      last_name: user.lastName,
    };
  }

  async register(dto: RegisterDto) {
    if (dto.password !== dto.password_confirm) {
      throw new BadRequestException('Passwords do not match');
    }
    const exists = await this.usersRepo.findOne({
      where: [{ username: dto.username }, { email: dto.email }],
    });
    if (exists) throw new BadRequestException('User already exists');

    const user = this.usersRepo.create({
      username: dto.username,
      email: dto.email,
      password: await bcrypt.hash(dto.password, 10),
      firstName: dto.first_name,
      lastName: dto.last_name,
      phone: dto.phone,
      role: UserRole.CLIENT,
    });
    await this.usersRepo.save(user);
    await this.cartRepo.save(this.cartRepo.create({ user }));
    return this.issueTokens(user);
  }

  async login(dto: LoginDto) {
    const user = await this.usersRepo.findOne({
      where: { username: dto.username },
    });
    if (!user || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException('Invalid credentials');
    }
    // If 2FA is enabled, do not issue tokens yet
    if (user.is2faEnabled) {
      return { requires_2fa: true, username: user.username };
    }
    return this.issueTokens(user);
  }

  async verify2fa(username: string, code: string) {
    const user = await this.usersRepo.findOne({ where: { username } });
    if (!user || !user.is2faEnabled || !user.totpSecret) {
      throw new UnauthorizedException('2FA not set up for this user');
    }
    const isValid = authenticator.verify({ token: code, secret: user.totpSecret });
    if (!isValid) throw new UnauthorizedException('Invalid or expired 2FA code');
    return this.issueTokens(user);
  }

  async setup2fa(userId: number) {
    const user = await this.usersRepo.findOne({ where: { id: userId } });
    if (!user) throw new UnauthorizedException();
    const secret = authenticator.generateSecret();
    const otpAuthUrl = authenticator.keyuri(user.email, 'Cyber Shop', secret);
    await this.usersRepo.update(userId, { totpSecret: secret });
    return { secret, otpAuthUrl };
  }

  async enable2fa(userId: number, code: string) {
    const user = await this.usersRepo.findOne({ where: { id: userId } });
    if (!user || !user.totpSecret) {
      throw new BadRequestException('Run /auth/2fa/setup first');
    }
    const isValid = authenticator.verify({ token: code, secret: user.totpSecret });
    if (!isValid) throw new UnauthorizedException('Invalid 2FA code');
    await this.usersRepo.update(userId, { is2faEnabled: true });
    return { message: '2FA enabled successfully' };
  }

  async disable2fa(userId: number) {
    await this.usersRepo.update(userId, { is2faEnabled: false, totpSecret: null as any });
    return { message: '2FA disabled' };
  }

  async refresh(refreshToken: string) {
    try {
      const payload = this.jwt.verify(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET || 'cyber-refresh-secret',
      });
      const user = await this.usersRepo.findOne({ where: { id: payload.sub } });
      if (!user) throw new UnauthorizedException();
      return { access: this.signAccess(user) };
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  private signAccess(user: User) {
    return this.jwt.sign(
      { sub: user.id, role: user.role },
      { secret: process.env.JWT_SECRET || 'cyber-secret-change-me', expiresIn: '30m' },
    );
  }

  private signRefresh(user: User) {
    return this.jwt.sign(
      { sub: user.id },
      {
        secret: process.env.JWT_REFRESH_SECRET || 'cyber-refresh-secret',
        expiresIn: '7d',
      },
    );
  }

  issueTokens(user: User) {
    return {
      access: this.signAccess(user),
      refresh: this.signRefresh(user),
      user: this.sanitize(user),
    };
  }
}
