import { PartialType } from '@nestjs/mapped-types';
import { CreateOutfitDto } from './create-outfit.dto.js';

// Semua field dari CreateOutfitDto menjadi opsional untuk PATCH
export class UpdateOutfitDto extends PartialType(CreateOutfitDto) {}
