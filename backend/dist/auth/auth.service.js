"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const typeorm_1 = require("@nestjs/typeorm");
const bcrypt = __importStar(require("bcrypt"));
const otplib_1 = require("otplib");
const typeorm_2 = require("typeorm");
const cart_entity_1 = require("../entities/cart.entity");
const user_entity_1 = require("../entities/user.entity");
let AuthService = class AuthService {
    constructor(usersRepo, cartRepo, jwt) {
        this.usersRepo = usersRepo;
        this.cartRepo = cartRepo;
        this.jwt = jwt;
    }
    sanitize(user) {
        const { password, totpSecret, ...rest } = user;
        return {
            ...rest,
            is_2fa_enabled: user.is2faEnabled,
            first_name: user.firstName,
            last_name: user.lastName,
        };
    }
    async register(dto) {
        if (dto.password !== dto.password_confirm) {
            throw new common_1.BadRequestException('Passwords do not match');
        }
        const exists = await this.usersRepo.findOne({
            where: [{ username: dto.username }, { email: dto.email }],
        });
        if (exists)
            throw new common_1.BadRequestException('User already exists');
        const user = this.usersRepo.create({
            username: dto.username,
            email: dto.email,
            password: await bcrypt.hash(dto.password, 10),
            firstName: dto.first_name,
            lastName: dto.last_name,
            phone: dto.phone,
            role: user_entity_1.UserRole.CLIENT,
        });
        await this.usersRepo.save(user);
        await this.cartRepo.save(this.cartRepo.create({ user }));
        return this.issueTokens(user);
    }
    async login(dto) {
        const user = await this.usersRepo.findOne({
            where: { username: dto.username },
        });
        if (!user || !(await bcrypt.compare(dto.password, user.password))) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        if (user.is2faEnabled) {
            return { requires_2fa: true, username: user.username };
        }
        return this.issueTokens(user);
    }
    async verify2fa(username, code) {
        const user = await this.usersRepo.findOne({ where: { username } });
        if (!user || !user.is2faEnabled || !user.totpSecret) {
            throw new common_1.UnauthorizedException('2FA not set up for this user');
        }
        const isValid = otplib_1.authenticator.verify({ token: code, secret: user.totpSecret });
        if (!isValid)
            throw new common_1.UnauthorizedException('Invalid or expired 2FA code');
        return this.issueTokens(user);
    }
    async setup2fa(userId) {
        const user = await this.usersRepo.findOne({ where: { id: userId } });
        if (!user)
            throw new common_1.UnauthorizedException();
        const secret = otplib_1.authenticator.generateSecret();
        const otpAuthUrl = otplib_1.authenticator.keyuri(user.email, 'Cyber Shop', secret);
        await this.usersRepo.update(userId, { totpSecret: secret });
        return { secret, otpAuthUrl };
    }
    async enable2fa(userId, code) {
        const user = await this.usersRepo.findOne({ where: { id: userId } });
        if (!user || !user.totpSecret) {
            throw new common_1.BadRequestException('Run /auth/2fa/setup first');
        }
        const isValid = otplib_1.authenticator.verify({ token: code, secret: user.totpSecret });
        if (!isValid)
            throw new common_1.UnauthorizedException('Invalid 2FA code');
        await this.usersRepo.update(userId, { is2faEnabled: true });
        return { message: '2FA enabled successfully' };
    }
    async disable2fa(userId) {
        await this.usersRepo.update(userId, { is2faEnabled: false, totpSecret: null });
        return { message: '2FA disabled' };
    }
    async refresh(refreshToken) {
        try {
            const payload = this.jwt.verify(refreshToken, {
                secret: process.env.JWT_REFRESH_SECRET || 'cyber-refresh-secret',
            });
            const user = await this.usersRepo.findOne({ where: { id: payload.sub } });
            if (!user)
                throw new common_1.UnauthorizedException();
            return { access: this.signAccess(user) };
        }
        catch {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
    }
    signAccess(user) {
        return this.jwt.sign({ sub: user.id, role: user.role }, { secret: process.env.JWT_SECRET || 'cyber-secret-change-me', expiresIn: '30m' });
    }
    signRefresh(user) {
        return this.jwt.sign({ sub: user.id }, {
            secret: process.env.JWT_REFRESH_SECRET || 'cyber-refresh-secret',
            expiresIn: '7d',
        });
    }
    issueTokens(user) {
        return {
            access: this.signAccess(user),
            refresh: this.signRefresh(user),
            user: this.sanitize(user),
        };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(cart_entity_1.Cart)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map