import {
  ConflictException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateOutfitDto, ItemOutfitDto } from './dto/create-outfit.dto.js';
import { UpdateOutfitDto } from './dto/update-outfit.dto.js';
import { OUTFIT_AWAL } from './outfit.seed.js';

// Selalu sertakan item, diurutkan sesuai urutan input
const SERTAKAN_ITEM = {
  items: {
    orderBy: { urutan: 'asc' },
    // Hanya kolom yang dibutuhkan klien; kolom internal (urutan, outfitId) tidak dikirim keluar
    select: { id: true, nama: true, platform: true, dimiliki: true, url: true },
  },
} satisfies Prisma.OutfitInclude;

@Injectable()
export class OutfitService implements OnModuleInit {
  // PrismaService disuntikkan (dependency injection), menggantikan array di memori
  constructor(private readonly prisma: PrismaService) {}

  // Isi data awal hanya bila tabel masih kosong
  async onModuleInit() {
    const jumlah = await this.prisma.outfit.count();
    if (jumlah === 0) {
      for (const dto of OUTFIT_AWAL) {
        await this.prisma.outfit.create({ data: this.dataBuat(dto) });
      }
    }
  }

  // CREATE
  async create(dto: CreateOutfitDto) {
    await this.pastikanNamaUnik(dto.nama);
    return this.prisma.outfit.create({
      data: this.dataBuat(dto),
      include: SERTAKAN_ITEM,
    });
  }

  // READ (semua), dengan filter opsional: where vibe / tier
  findAll(filter: { vibe?: string; tier?: string } = {}) {
    return this.prisma.outfit.findMany({
      where: {
        ...(filter.vibe && { vibe: filter.vibe }),
        ...(filter.tier && { tier: filter.tier }),
      },
      include: SERTAKAN_ITEM,
      orderBy: { id: 'desc' }, // terbaru paling atas
    });
  }

  // READ (satu)
  async findOne(id: number) {
    const outfit = await this.prisma.outfit.findUnique({
      where: { id },
      include: SERTAKAN_ITEM,
    });
    if (!outfit) {
      throw new NotFoundException(`Outfit dengan id ${id} tidak ditemukan`);
    }
    return outfit;
  }

  // UPDATE
  async update(id: number, dto: UpdateOutfitDto) {
    await this.findOne(id); // otomatis 404 jika tidak ada
    if (dto.nama !== undefined) {
      await this.pastikanNamaUnik(dto.nama, id);
    }

    const { items, nama, targetBeli, ...sisa } = dto;
    const data: Prisma.OutfitUpdateInput = { ...sisa };
    if (nama !== undefined) data.nama = nama.trim();
    if (targetBeli !== undefined) data.targetBeli = new Date(targetBeli);

    if (items === undefined) {
      return this.prisma.outfit.update({
        where: { id },
        data,
        include: SERTAKAN_ITEM,
      });
    }

    // Item diganti seluruhnya: hapus yang lama lalu buat ulang, dalam satu transaksi
    const [, diperbarui] = await this.prisma.$transaction([
      this.prisma.itemOutfit.deleteMany({ where: { outfitId: id } }),
      this.prisma.outfit.update({
        where: { id },
        data: { ...data, items: { create: this.dataItem(items) } },
        include: SERTAKAN_ITEM,
      }),
    ]);
    return diperbarui;
  }

  // DELETE (item ikut terhapus lewat onDelete: Cascade)
  async remove(id: number) {
    const outfit = await this.findOne(id);
    await this.prisma.outfit.delete({ where: { id } });
    return { message: `Outfit "${outfit.nama}" berhasil dihapus` };
  }

  // QUERY LANJUTAN (nilai tambah): statistik dengan count dan groupBy
  async statistik() {
    const [totalOutfit, totalItem, itemDimiliki, perVibe] = await Promise.all([
      this.prisma.outfit.count(),
      this.prisma.itemOutfit.count(),
      this.prisma.itemOutfit.count({ where: { dimiliki: true } }),
      this.prisma.outfit.groupBy({ by: ['vibe'], _count: { _all: true } }),
    ]);
    return {
      totalOutfit,
      totalItem,
      itemDimiliki,
      itemPerluDibeli: totalItem - itemDimiliki,
      perVibe: perVibe.map((v) => ({ vibe: v.vibe, jumlah: v._count._all })),
    };
  }

  // --- fungsi bantu ---

  // Skenario error: 409 Conflict jika nama outfit sudah dipakai (tanpa membedakan huruf besar/kecil)
  private async pastikanNamaUnik(nama: string, abaikanId?: number) {
    const kembar = await this.prisma.outfit.findFirst({
      where: {
        nama: { equals: nama.trim(), mode: 'insensitive' },
        ...(abaikanId !== undefined && { NOT: { id: abaikanId } }),
      },
    });
    if (kembar) {
      throw new ConflictException(`Outfit dengan nama "${nama}" sudah ada`);
    }
  }

  private dataBuat(dto: CreateOutfitDto): Prisma.OutfitCreateInput {
    return {
      nama: dto.nama.trim(),
      vibe: dto.vibe,
      kategori: dto.kategori,
      cutting: dto.cutting,
      tier: dto.tier,
      gambar: dto.gambar ?? '',
      targetBeli: dto.targetBeli ? new Date(dto.targetBeli) : null,
      items: { create: this.dataItem(dto.items) },
    };
  }

  private dataItem(items: ItemOutfitDto[]) {
    return items.map((item, urutan) => ({
      ...(item.id && { id: item.id }), // pertahankan id lama saat item dikirim ulang
      nama: item.nama.trim(),
      platform: item.platform,
      dimiliki: item.dimiliki ?? false,
      ...(item.url && { url: item.url }),
      urutan,
    }));
  }
}
