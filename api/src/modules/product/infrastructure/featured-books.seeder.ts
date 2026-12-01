import { Logger, OnApplicationBootstrap } from '@nestjs/common';
import { SeedFeaturedBooksUseCase } from '@modules/product/domain/use-cases/seed-featured-books.use-case';

export interface FeaturedBooksSeederOptions {
    enabled: boolean
    count: number
}

// Ao subir a API, se a loja estiver vazia, busca alguns livros aleatórios
// no catálogo externo para a vitrine não ficar em branco.
export class FeaturedBooksSeeder implements OnApplicationBootstrap {
    private readonly logger = new Logger(FeaturedBooksSeeder.name);

    constructor(
        private readonly seedFeaturedBooksUseCase: SeedFeaturedBooksUseCase,
        private readonly options: FeaturedBooksSeederOptions,
    ) {}

    onApplicationBootstrap() {
        if (!this.options.enabled) return;

        // sem await: não atrasa nem derruba a inicialização da API
        void this.seed();
    }

    private async seed() {
        try {
            const imported = await this.seedFeaturedBooksUseCase.execute({
                count: this.options.count,
                onlyIfEmpty: true,
            });

            if (imported.length > 0) {
                this.logger.log(`${imported.length} livros em destaque adicionados automaticamente.`);
            }
        } catch (error) {
            this.logger.warn(
                `Não foi possível adicionar livros automaticamente: ${
                    error instanceof Error ? error.message : String(error)
                }`,
            );
        }
    }
}
