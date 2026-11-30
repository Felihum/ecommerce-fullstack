import { Controller, Get } from "@nestjs/common";
import { Authenticated } from "@infrastructure/authentication/decorators/authenticated.decorator";
import { CurrentUser } from "@infrastructure/authentication/decorators/current-user.decorator";
import { type AuthenticatedUserOutput } from "@modules/auth/domain/use-cases/authenticate-access-token.use-case";
import { ListPurchaseByUserUseCase } from "../domain/use-cases/list-purchase-by-user.use-case";

@Controller("purchase")
export class PurchaseController{

    constructor(
        private readonly listPurchaseUseCase: ListPurchaseByUserUseCase
    ){}

    @Authenticated()
    @Get("")
    async list(@CurrentUser() user: AuthenticatedUserOutput){
        return this.listPurchaseUseCase.execute(user.userId)
    }
}