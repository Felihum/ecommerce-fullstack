import { createContext } from "react";
import { User } from "../types/user";

export interface LoginInput {
    email: string;
    password: string;
}

export interface RegisterInput { 
    cpf: string, 
    email: string, 
    name: string, 
    password: string
}

export interface AuthContextData {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;

    setUser: (user: User | null) => void;
    setAccessToken: (token: string) => void;
    register: (input: RegisterInput) => void;
    login: (input: LoginInput) => Promise<User>;
    logout: () => void;
}

export const AuthContext = createContext<AuthContextData | null>(null);