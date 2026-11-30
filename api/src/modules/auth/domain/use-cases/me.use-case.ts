import { ULID } from "@shared/domain/value-objects/ulid.vo";
import { UserRepositoryInterface } from "../contracts/user.repository.interface";
import { UserNotFoundException } from "../exceptions/user-not-found.exception";

export interface MeOutput {
    id: string
    name: string,
    email: string
}

export class MeUseCase{
    constructor(
        private readonly userRepository: UserRepositoryInterface
    ){}

    async execute(userId: string){
        const user = await this.userRepository.findById(ULID.from(userId))

        if(!user){
            throw new UserNotFoundException()
        }

        const output: MeOutput = {
            id: user.id.toString(),
            name: user.name,
            email: user.email.toString()
        }

        return output
    }
}