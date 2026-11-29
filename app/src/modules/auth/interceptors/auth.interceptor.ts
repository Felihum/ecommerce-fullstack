import axios, {
    AxiosInstance,
    InternalAxiosRequestConfig
} from 'axios';

import { EnvSchema } from '../../../config/env.schema';
import { TokenStorage } from '../token-storage';

interface AuthRequestConfig extends InternalAxiosRequestConfig {
    skipAuth?: boolean;
    _retry?: boolean;
}

export function setupAuthInterceptor(
    client: AxiosInstance,
    tokenStorage: TokenStorage,
    onUnauthorized: () => void
): void {
    let refreshPromise: Promise<string> | null = null;

    async function refreshToken(): Promise<string> {
        if (!refreshPromise) {
            refreshPromise = axios
                .post(
                    `${EnvSchema.REACT_APP_API_URL}/auth/refresh`,
                    {},
                    { withCredentials: true }
                )
                .then(response => {
                    const accessToken = response.data.accessToken;

                    tokenStorage.setAccessToken(accessToken);

                    return accessToken;
                })
                .finally(() => {
                    refreshPromise = null;
                });
        }

        return refreshPromise;
    }

    client.interceptors.request.use(config => {
        const authConfig = config as AuthRequestConfig;

        if (!authConfig.skipAuth) {
            const token = tokenStorage.getAccessToken();

            if (token) {
                authConfig.headers.set(
                    'Authorization',
                    `Bearer ${token}`
                );
            }
        }

        return authConfig;
    });

    client.interceptors.response.use(
        response => response,

        async error => {
            const originalRequest = error.config as
                | AuthRequestConfig
                | undefined;

            if (
                error.response?.status !== 401 ||
                !originalRequest ||
                originalRequest._retry ||
                originalRequest.skipAuth
            ) {
                return Promise.reject(error);
            }

            originalRequest._retry = true;

            try {
                const newToken = await refreshToken();

                originalRequest.headers.set(
                    'Authorization',
                    `Bearer ${newToken}`
                );

                return client(originalRequest);
            } catch (refreshError) {
                tokenStorage.clear();
                onUnauthorized();

                return Promise.reject(refreshError);
            }
        }
    );
}