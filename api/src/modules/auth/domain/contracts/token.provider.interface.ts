export interface TokenPayload{
    userId: string,
}

export interface TokenResponse{
    value: string,
    duration: number
}

export const ACCESS_TOKEN_EXPIRATION_MS = 10 * 1000;
export const REFRESH_TOKEN_EXPIRATION_MS = 7 * 24 * 60 * 60 * 1000;

export interface TokenProviderInterface{
    generateAccessToken(payload: TokenPayload): Promise<TokenResponse>;
    verifyAccessToken(token: string): Promise<TokenPayload>;
    generateRefreshToken(payload: TokenPayload): Promise<TokenResponse>;
    verifyRefreshToken(token: string): Promise<TokenPayload>;
}