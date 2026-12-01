import { Body, Controller, Get, Param, Put } from "@nestjs/common";
import { Authenticated } from "@infrastructure/authentication/decorators/authenticated.decorator";
import { CurrentUser } from "@infrastructure/authentication/decorators/current-user.decorator";
import { type AuthenticatedUserOutput } from "@modules/auth/domain/use-cases/authenticate-access-token.use-case";
import { GetReadingProgressUseCase } from "../domain/use-cases/get-reading-progress.use-case";
import { ListReadingProgressUseCase } from "../domain/use-cases/list-reading-progress.use-case";
import { type SaveReadingProgressInput, SaveReadingProgressUseCase } from "../domain/use-cases/save-reading-progress.use-case";

@Controller("reading-progress")
export class ReadingProgressController {
    constructor(
        private readonly listReadingProgressUseCase: ListReadingProgressUseCase,
        private readonly getReadingProgressUseCase: GetReadingProgressUseCase,
        private readonly saveReadingProgressUseCase: SaveReadingProgressUseCase,
    ) {}

    @Authenticated()
    @Get("")
    async list(@CurrentUser() user: AuthenticatedUserOutput) {
        return this.listReadingProgressUseCase.execute(user.userId)
    }

    @Authenticated()
    @Get(":productId")
    async get(
        @CurrentUser() user: AuthenticatedUserOutput,
        @Param("productId") productId: string,
    ) {
        return this.getReadingProgressUseCase.execute(user.userId, productId)
    }

    @Authenticated()
    @Put(":productId")
    async save(
        @CurrentUser() user: AuthenticatedUserOutput,
        @Param("productId") productId: string,
        @Body() input: SaveReadingProgressInput,
    ) {
        return this.saveReadingProgressUseCase.execute(user.userId, productId, input)
    }
}
