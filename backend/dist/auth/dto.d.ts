export declare class RegisterDto {
    username: string;
    email: string;
    password: string;
    password_confirm: string;
    first_name?: string;
    last_name?: string;
    phone?: string;
}
export declare class LoginDto {
    username: string;
    password: string;
}
export declare class RefreshDto {
    refresh: string;
}
export declare class TwoFaVerifyDto {
    username: string;
    code: string;
}
export declare class Enable2faDto {
    code: string;
}
