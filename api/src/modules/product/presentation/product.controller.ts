import { BadRequestException, Body, Controller, Get, Param, Patch, Post, UploadedFiles, UseInterceptors } from "@nestjs/common";
import { type CreateProductInput, CreateProductUseCase, ProductFilesInput } from "../domain/use-cases/create-product.use-case";
import { type UpdateProductInput, UpdateProductUseCase } from "../domain/use-cases/update-product.use-case";
import { ListProductsUseCase } from "../domain/use-cases/list-products.use-case";
import { Authenticated } from "@infrastructure/authentication/decorators/authenticated.decorator";
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from "multer";

@Controller("product")
export class ProductController{

    constructor(
        private readonly listProductsUseCase: ListProductsUseCase,
        private readonly createProductUseCase: CreateProductUseCase,
        private readonly updateProductUseCase: UpdateProductUseCase
    ){}

    @Get("")
    async list(){
        return this.listProductsUseCase.execute()
    }

    @Authenticated()
    @Post("")
    @UseInterceptors(
        FileFieldsInterceptor(
            [
                { name: 'imageFile', maxCount: 1 },
                { name: 'contentFile', maxCount: 1 }
            ],
            {
                storage: memoryStorage(),
            }
        )
    )
    async create(
        @Body() input: CreateProductInput,
        @UploadedFiles() files: {
            imageFile?: Express.Multer.File[];
            contentFile?: Express.Multer.File[];
        }
    ) {
        const imageFile = files.imageFile?.[0];
        const contentFile = files.contentFile?.[0];

        if (!imageFile) {
            throw new BadRequestException('Image file is required');
        }

        if (!contentFile) {
            throw new BadRequestException('Content file is required');
        }

        const filesInput: ProductFilesInput = {
            imageBuffer: imageFile.buffer,
            imageMimeType: imageFile.mimetype,
            contentBuffer: contentFile.buffer,
            contentMimeType: contentFile.mimetype
        };

        return this.createProductUseCase.execute(
            input,
            filesInput
        );
    }
    
    @Authenticated()
    @Patch(":id")
    async update(@Param('id') id: string, @Body() input: UpdateProductInput){
        return this.updateProductUseCase.execute(id, input)
    }
}