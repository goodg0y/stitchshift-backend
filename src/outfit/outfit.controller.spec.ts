import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { OutfitController } from './outfit.controller.js';
import { OutfitService } from './outfit.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('OutfitController', () => {
  let controller: OutfitController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OutfitController],
      providers: [
        OutfitService,
        {
          provide: PrismaService,
          useValue: {}, // isi mock method jika nanti dibutuhkan
        },
        {
          provide: JwtService,
          useValue: {}, // dibutuhkan oleh AuthGuard pada OutfitController
        },
      ],
    }).compile();

    controller = module.get<OutfitController>(OutfitController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
