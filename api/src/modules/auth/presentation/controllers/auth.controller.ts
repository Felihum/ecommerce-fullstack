import { Authenticated } from "@infrastructure/authentication/decorators/authenticated.decorator";
import { CurrentUser } from "@infrastructure/authentication/decorators/current-user.decorator";
import { type AuthenticatedUserOutput } from "@modules/auth/domain/use-cases/authenticate-access-token.use-case";
import { LoginUseCase, type LoginInput } from "@modules/auth/domain/use-cases/login.use-case";
import { MeUseCase } from "@modules/auth/domain/use-cases/me.use-case";
import { RefreshTokenUseCase } from "@modules/auth/domain/use-cases/refresh-token.use-case";
import { RegisterUseCase, type RegisterInput } from "@modules/auth/domain/use-cases/register.use-case";
import { Body, Controller, Get, Post, Req, Res, UnauthorizedException } from "@nestjs/common";
import { type Response, type Request } from "express";

const REFRESH_TOKEN_COOKIE = "refreshToken";

@Controller("auth")
export class AuthController{

    constructor(
        private readonly loginUseCase: LoginUseCase,
        private readonly meUseCase: MeUseCase, 
        private readonly registerUseCase: RegisterUseCase,
        private readonly refreshTokenUseCase: RefreshTokenUseCase
    ){}

    private getRefreshCookieOptions() {
        const isProduction = process.env.NODE_ENV === "production";

        return {
            httpOnly: true,
            secure: isProduction,
            sameSite: "lax" as const,
            path: "/auth/refresh",
            maxAge: 7 * 24 * 60 * 60 * 1000
        };
    }

    @Post("/login")
    async login(
        @Body() input: LoginInput,
        @Res({ passthrough: true }) response: Response
    ) {
        const result = await this.loginUseCase.execute(input);

        response.cookie(
            REFRESH_TOKEN_COOKIE,
            result.refreshToken,
            this.getRefreshCookieOptions()
        );

        const { refreshToken, ...output } = result;

        return output;
    }

    @Authenticated()
    @Get("/me")
    async me(@CurrentUser() user: AuthenticatedUserOutput){
        return await this.meUseCase.execute(user.userId)
    }

    @Post("/register")
    async register(@Body() input: RegisterInput){
        return this.registerUseCase.execute(input)
    }

    @Post("/refresh")
    async refresh(
        @Req() request: Request,
        @Res({ passthrough: true }) response: Response
    ) {
        const refreshToken = request.cookies?.[REFRESH_TOKEN_COOKIE];

        if (!refreshToken) {
            throw new UnauthorizedException("Refresh token não encontrado.");
        }

        const result = await this.refreshTokenUseCase.execute({
            refreshToken
        });

        response.cookie(
            REFRESH_TOKEN_COOKIE,
            result.refreshToken,
            this.getRefreshCookieOptions()
        );

        const { refreshToken: _, ...output } = result;

        return output;
    }
}