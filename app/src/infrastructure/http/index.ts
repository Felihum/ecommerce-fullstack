import { tokenStorage } from '../../modules/auth';
import { HttpClient } from './http-client';

export const httpClient = new HttpClient(
    tokenStorage,
    () => {
        window.location.href = '/login';
    }
);