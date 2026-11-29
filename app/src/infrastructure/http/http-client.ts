import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import { EnvSchema } from '../../config/env.schema';
import { TokenStorage } from '../../modules/auth/token-storage';
import { setupAuthInterceptor } from '../../modules/auth/interceptors/auth.interceptor';

export class HttpClient {
    private readonly client: AxiosInstance;

    constructor(
        tokenStorage: TokenStorage,
        onUnauthorized: () => void
    ) {
        this.client = axios.create({
            baseURL: EnvSchema.REACT_APP_API_URL,
            withCredentials: true,
            headers: {
                'Content-Type': 'application/json'
            }
        });

        setupAuthInterceptor(
            this.client,
            tokenStorage,
            onUnauthorized
        );
    }

    async get<T>(
        url: string,
        config?: AxiosRequestConfig
    ): Promise<T> {
        const response = await this.client.get<T>(url, config);
        return response.data;
    }

    async post<T>(
        url: string,
        data?: unknown,
        config?: AxiosRequestConfig
    ): Promise<T> {
        const response = await this.client.post<T>(url, data, config);
        return response.data;
    }

    async put<T>(
        url: string,
        data?: unknown,
        config?: AxiosRequestConfig
    ): Promise<T> {
        const response = await this.client.put<T>(url, data, config);
        return response.data;
    }

    async patch<T>(
        url: string,
        data?: unknown,
        config?: AxiosRequestConfig
    ): Promise<T> {
        const response = await this.client.patch<T>(url, data, config);
        return response.data;
    }

    async delete<T>(
        url: string,
        config?: AxiosRequestConfig
    ): Promise<T> {
        const response = await this.client.delete<T>(url, config);
        return response.data;
    }
}