export interface TokenStorage {
    getAccessToken(): string | null;
    setAccessToken(token: string): void;
    clear(): void;
}

export class MemoryTokenStorage implements TokenStorage {

    getAccessToken(): string | null {
        return localStorage.getItem("accessToken");
    }

    setAccessToken(token: string): void {
        localStorage.setItem("accessToken", token);
    }

    clear(): void {
        localStorage.removeItem("accessToken");
    }
}