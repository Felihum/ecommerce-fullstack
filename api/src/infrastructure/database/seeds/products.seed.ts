
import { CreateProductInput, CreateProductUseCase } from '@modules/product/domain/use-cases/create-product.use-case';
import { NestFactory } from '@nestjs/core';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { AppModule } from '../../../applications/api/app.module';
import 'reflect-metadata';

interface ProductSeedData extends CreateProductInput {}

const ROOT_PATH = process.cwd();
const ASSETS_PATH = path.join(ROOT_PATH, 'assets');
const PRODUCTS_JSON_PATH = path.join(ASSETS_PATH, 'products.json');

const IMAGE_MIME_TYPES: Record<string, string> = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
};

async function loadProducts(): Promise<ProductSeedData[]> {
    const content = await readFile(PRODUCTS_JSON_PATH, 'utf-8');

    return JSON.parse(content) as ProductSeedData[];
}

async function loadProductFiles(title: string) {
    const productDirectory = path.join(ASSETS_PATH, title);

    const files = await readdir(productDirectory);

    const imageFileName = files.find(file =>
        /^image\.(jpg|jpeg|png|webp)$/i.test(file)
    );

    if (!imageFileName) {
        throw new Error(
            `Image not found for product "${title}".`
        );
    }

    const imageExtension = path.extname(imageFileName).toLowerCase();
    const imageMimeType = IMAGE_MIME_TYPES[imageExtension];

    if (!imageMimeType) {
        throw new Error(
            `Unsupported image format for product "${title}".`
        );
    }

    const imagePath = path.join(productDirectory, imageFileName);
    const contentPath = path.join(productDirectory, 'content.epub');

    const [imageBuffer, contentBuffer] = await Promise.all([
        readFile(imagePath),
        readFile(contentPath),
    ]);

    return {
        imageBuffer,
        imageMimeType,
        contentBuffer,
        contentMimeType: 'application/epub+zip',
    };
}

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);

    try {
        const createProductUseCase = app.get(CreateProductUseCase);

        const products = await loadProducts();

        console.log(`Found ${products.length} products to seed.\n`);

        for (const product of products) {
            console.log(`Creating product: ${product.title}`);

            const filesInput = await loadProductFiles(product.title);

            await createProductUseCase.execute(
                product,
                filesInput
            );

            console.log(
                `Product "${product.title}" created successfully.\n`
            );
        }

        console.log('Product seed completed successfully!');
    } finally {
        await app.close();
    }
}

bootstrap().catch(error => {
    console.error('Product seed failed:', error);
    process.exitCode = 1;
});
