import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { AuthService } from './auth.service';
import { LoginDto, RefreshDto, RegisterDto, TwoFaVerifyDto, Enable2faDto } from './dto';
export declare class AuthController {
    private auth;
    private usersRepo;
    constructor(auth: AuthService, usersRepo: Repository<User>);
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
    refresh(dto: RefreshDto): Promise<{
        access: string;
    }>;
    verify2fa(dto: TwoFaVerifyDto): Promise<{
        access: string;
        refresh: string;
        user: any;
    }>;
    setup2fa(req: {
        user: User;
    }): Promise<{
        secret: string;
        otpAuthUrl: string;
    }>;
    enable2fa(req: {
        user: User;
    }, dto: Enable2faDto): Promise<{
        message: string;
    }>;
    disable2fa(req: {
        user: User;
    }): Promise<{
        message: string;
    }>;
}
export declare class ProfileController {
    private usersRepo;
    constructor(usersRepo: Repository<User>);
    getProfile(req: {
        user: User;
    }): {
        id: number;
        username: string;
        email: string;
        first_name: string;
        last_name: string;
        phone: string;
        role: import("../entities/user.entity").UserRole;
        is_2fa_enabled: boolean;
    };
    updateProfile(req: {
        user: User;
    }, body: {
        first_name?: string;
        last_name?: string;
        phone?: string;
        email?: string;
    }): Promise<{
        id: number;
        username: string;
        email: string;
        first_name: string;
        last_name: string;
        phone: string;
        role: import("../entities/user.entity").UserRole;
        is_2fa_enabled: boolean;
    }>;
}
