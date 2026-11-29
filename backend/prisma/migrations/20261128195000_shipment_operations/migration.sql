-- Shipment foreign keys reference Warehouse(id, companyId).
CREATE UNIQUE INDEX IF NOT EXISTS "Warehouse_id_companyId_key" ON "Warehouse"("id", "companyId");

-- Clear the enum left behind if a previous attempt failed partway through.
DROP TYPE IF EXISTS "ShipmentStatus";
CREATE TYPE "ShipmentStatus" AS ENUM ('EN_PREPARATION', 'EN_TRANSIT', 'DEDOUANEMENT', 'LIVRE');

CREATE TABLE "Shipment" (
    "id" SERIAL NOT NULL,
    "companyId" INTEGER NOT NULL,
    "referenceCargaison" VARCHAR(80) NOT NULL,
    "entrepotDepartId" INTEGER NOT NULL,
    "entrepotArriveeId" INTEGER NOT NULL,
    "valeurMarchandise" DOUBLE PRECISION NOT NULL,
    "volumeUnites" INTEGER NOT NULL,
    "statut" "ShipmentStatus" NOT NULL DEFAULT 'EN_PREPARATION',
    "dateExpedition" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Shipment_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "Shipment_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Shipment_depart_company_fkey" FOREIGN KEY ("entrepotDepartId", "companyId") REFERENCES "Warehouse"("id", "companyId") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Shipment_arrivee_company_fkey" FOREIGN KEY ("entrepotArriveeId", "companyId") REFERENCES "Warehouse"("id", "companyId") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Shipment_route_distinct_check" CHECK ("entrepotDepartId" <> "entrepotArriveeId"),
    CONSTRAINT "Shipment_value_positive_check" CHECK ("valeurMarchandise" > 0),
    CONSTRAINT "Shipment_volume_positive_check" CHECK ("volumeUnites" > 0)
);

CREATE UNIQUE INDEX "Shipment_companyId_referenceCargaison_key" ON "Shipment"("companyId", "referenceCargaison");
CREATE INDEX "Shipment_companyId_statut_idx" ON "Shipment"("companyId", "statut");
CREATE INDEX "Shipment_companyId_entrepotDepartId_idx" ON "Shipment"("companyId", "entrepotDepartId");
CREATE INDEX "Shipment_companyId_entrepotArriveeId_idx" ON "Shipment"("companyId", "entrepotArriveeId");
CREATE INDEX "Shipment_companyId_dateExpedition_idx" ON "Shipment"("companyId", "dateExpedition");
