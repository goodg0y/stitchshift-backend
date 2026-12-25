import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { OutfitService } from './outfit.service.js';
import { CreateOutfitDto } from './dto/create-outfit.dto.js';
import { UpdateOutfitDto } from './dto/update-outfit.dto.js';

// Semua endpoint outfit bersifat privat: wajib membawa token JWT
@UseGuards(AuthGuard)
@Controller('outfit')
export class OutfitController {
  constructor(private readonly outfitService: OutfitService) {}

  @Post()
  create(@Body() createOutfitDto: CreateOutfitDto) {
    return this.outfitService.create(createOutfitDto);
  }

  // Filter opsional: GET /outfit?vibe=Streetwear&tier=Casual
  @Get()
  findAll(@Query('vibe') vibe?: string, @Query('tier') tier?: string) {
    return this.outfitService.findAll({ vibe, tier });
  }

  // Harus di atas ':id' agar "statistik" tidak dibaca sebagai id
  @Get('statistik')
  statistik() {
    return this.outfitService.statistik();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.outfitService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateOutfitDto: UpdateOutfitDto,
  ) {
    return this.outfitService.update(id, updateOutfitDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.outfitService.remove(id);
  }
}
