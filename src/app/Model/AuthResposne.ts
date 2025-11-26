export interface AuthResponse {
    idToken: string;
    email: string;
    refreshToken: string;
    _expiresIn: string;
    localId: string;
    registered?: boolean;
}