import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";

import { AuthContext, LoginInput, RegisterInput } from "./auth.context";
import { User } from "../types/user";
import { tokenStorage } from "..";
import { httpClient } from "../../../infrastructure/http";

interface AuthProviderProps {
    children: ReactNode;
}

interface LoginResponse {
    accessToken: string;
}

export function AuthProvider({ children }: AuthProviderProps) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const logout = useCallback(() => {
        setUser(null);

        tokenStorage.clear()
    }, []);

    const login = useCallback(async (input: LoginInput) => {
        const response = await httpClient.post<LoginResponse>(
            "/auth/login",
            input,
            {
                skipAuth: true,
                withCredentials: true,
            }
        );

        tokenStorage.setAccessToken(response.accessToken);

        const authenticatedUser = await httpClient.get<User>("/auth/me");

        setUser(authenticatedUser);

        return authenticatedUser;
    }, []);

    const register = useCallback(async (input: RegisterInput) => {
        await httpClient.post(
            '/auth/register', 
            input, 
            {
                skipAuth: true
            }
        );
    }, []);

    useEffect(() => {
        async function initialize() {
            try {
                const authenticatedUser = await httpClient.get<User>("/auth/me");

                setUser(authenticatedUser);
            } catch {
                setUser(null);
            } finally {
                setIsLoading(false);
            }
        }

        initialize();
    }, []);

    const setAccessToken = (token: string) => {
        tokenStorage.setAccessToken(token)
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated: user !== null,
                isLoading,
                setUser,
                setAccessToken,
                register,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}