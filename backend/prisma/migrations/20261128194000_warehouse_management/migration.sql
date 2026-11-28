CREATE UNIQUE INDEX "Country_id_companyId_key" ON "Country"("id", "companyId");

CREATE TABLE "Warehouse" (
    "id" SERIAL NOT NULL,
    "companyId" INTEGER NOT NULL,
    "paysId" INTEGER NOT NULL,
    "ville" VARCHAR(100) NOT NULL,
    "nomEntrepot" VARCHAR(140) NOT NULL,
    "capaciteActuelle" INTEGER NOT NULL DEFAULT 0,
    "capaciteTotale" INTEGER NOT NULL,
    "responsableSite" VARCHAR(120) NOT NULL,
    "archivee" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Warehouse_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "Warehouse_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Warehouse_paysId_companyId_fkey" FOREIGN KEY ("paysId", "companyId") REFERENCES "Country"("id", "companyId") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Warehouse_capacity_check" CHECK ("capaciteActuelle" >= 0 AND "capaciteTotale" > 0 AND "capaciteActuelle" <= "capaciteTotale")
);

CREATE TABLE "UserWarehouse" (
    "userId" INTEGER NOT NULL,
    "warehouseId" INTEGER NOT NULL,
    CONSTRAINT "UserWarehouse_pkey" PRIMARY KEY ("userId", "warehouseId"),
    CONSTRAINT "UserWarehouse_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "UserWarehouse_warehouseId_fkey" FOREIGN KEY ("warehouseId") REFERENCES "Warehouse"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "Warehouse_companyId_paysId_archivee_idx" ON "Warehouse"("companyId", "paysId", "archivee");
CREATE INDEX "UserWarehouse_warehouseId_idx" ON "UserWarehouse"("warehouseId");
