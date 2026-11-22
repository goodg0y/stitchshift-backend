-- CreateTable
CREATE TABLE "Outfit" (
    "id" SERIAL NOT NULL,
    "nama" TEXT NOT NULL,
    "vibe" TEXT NOT NULL,
    "kategori" TEXT NOT NULL,
    "cutting" TEXT NOT NULL,
    "tier" TEXT NOT NULL,
    "gambar" TEXT NOT NULL DEFAULT '',
    "targetBeli" DATE,
    "dibuatPada" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Outfit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ItemOutfit" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "dimiliki" BOOLEAN NOT NULL DEFAULT false,
    "urutan" INTEGER NOT NULL DEFAULT 0,
    "outfitId" INTEGER NOT NULL,

    CONSTRAINT "ItemOutfit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Outfit_nama_key" ON "Outfit"("nama");

-- AddForeignKey
ALTER TABLE "ItemOutfit" ADD CONSTRAINT "ItemOutfit_outfitId_fkey" FOREIGN KEY ("outfitId") REFERENCES "Outfit"("id") ON DELETE CASCADE ON UPDATE CASCADE;
