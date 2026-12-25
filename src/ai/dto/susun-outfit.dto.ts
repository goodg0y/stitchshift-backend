import { IsString, MaxLength, MinLength } from 'class-validator';

export class SusunOutfitDto {
  @IsString()
  @MinLength(10, { message: 'Deskripsi minimal 10 karakter' })
  @MaxLength(500, { message: 'Deskripsi maksimal 500 karakter' }) // batasi biaya dan permukaan serangan
  deskripsi: string;
}
