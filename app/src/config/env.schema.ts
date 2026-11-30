import { z } from "zod";

const envSchema = z.object({
    NODE_ENV: z.string().default("development"),
    REACT_APP_API_URL: z.string().min(1)
});

export const EnvSchema = envSchema.parse({
    NODE_ENV: process.env.NODE_ENV,
    REACT_APP_API_URL: process.env.REACT_APP_API_URL
});