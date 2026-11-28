CREATE TABLE "Country" (
    "id" SERIAL NOT NULL,
    "companyId" INTEGER NOT NULL,
    "nomPays" VARCHAR(100) NOT NULL,
    "codeIso" CHAR(2) NOT NULL,
    "taxeDouanierePourcentage" DOUBLE PRECISION NOT NULL,
    "directeurZone" VARCHAR(120) NOT NULL,
    "budgetInfrastructure" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Country_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "Country_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "Country_companyId_codeIso_key" ON "Country"("companyId", "codeIso");
CREATE INDEX "Country_companyId_nomPays_idx" ON "Country"("companyId", "nomPays");
