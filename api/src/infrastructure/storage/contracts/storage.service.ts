export interface StorageServiceInterface {
    upload(key: string, file: Buffer, contentType: string): Promise<string>;
    delete(key: string): Promise<void>;
}