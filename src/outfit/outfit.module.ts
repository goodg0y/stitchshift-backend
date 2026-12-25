import { Module } from '@nestjs/common';
import { OutfitService } from './outfit.service.js';
import { OutfitController } from './outfit.controller.js';

@Module({
  controllers: [OutfitController],
  providers: [OutfitService],
})
export class OutfitModule {}
