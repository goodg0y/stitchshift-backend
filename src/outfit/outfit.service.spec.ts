import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { OutfitService } from './outfit.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('OutfitService', () => {
  let service: OutfitService;

  const mockPrismaService = {
    outfit: {
      count: jest.fn(),
      // tambahkan method Prisma lain yang dipakai saat mulai menulis test method
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OutfitService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<OutfitService>(OutfitService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
