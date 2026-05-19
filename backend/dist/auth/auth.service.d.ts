import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import { Cart } from '../entities/cart.entity';
import { User } from '../entities/user.entity';
import { LoginDto, RegisterDto } from './dto';
export declare class AuthService {
    private usersRepo;
    private cartRepo;
    private jwt;
    constructor(usersRepo: Repository<User>, cartRepo: Repository<Cart>, jwt: JwtService);
    private sanitize;
    register(dto: RegisterDto): Promise<{
        access: string;
        refresh: string;
        user: any;
    }>;
    login(dto: LoginDto): Promise<{
        access: string;
        refresh: string;
        user: any;
    } | {
        requires_2fa: boolean;
        username: string;
    }>;
    verify2fa(username: string, code: string): Promise<{
        access: string;
        refresh: string;
        user: any;
    }>;
    setup2fa(userId: number): Promise<{
        secret: string;
        otpAuthUrl: string;
    }>;
    enable2fa(userId: number, code: string): Promise<{
        message: string;
    }>;
    disable2fa(userId: number): Promise<{
        message: string;
    }>;
    refresh(refreshToken: string): Promise<{
        access: string;
    }>;
    private signAccess;
    private signRefresh;
    issueTokens(user: User): {
        access: string;
        refresh: string;
        user: any;
    };
}
