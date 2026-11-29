CREATE TYPE "ResourceStatus" AS ENUM ('DISPONIBLE', 'UTILISEE', 'MAINTENANCE');

CREATE TABLE "Resource" (
    "id" SERIAL NOT NULL,
    "companyId" INTEGER NOT NULL,
    "nom" VARCHAR(120) NOT NULL,
    "categorie" VARCHAR(60) NOT NULL,
    "description" VARCHAR(1000),
    "quantite" INTEGER NOT NULL DEFAULT 1,
    "unite" VARCHAR(24) NOT NULL DEFAULT 'unité',
    "emplacement" VARCHAR(120),
    "statut" "ResourceStatus" NOT NULL DEFAULT 'DISPONIBLE',
    "createdById" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Resource_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "Resource_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Resource_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Resource_quantite_range_check" CHECK ("quantite" >= 0 AND "quantite" <= 1000000)
);

CREATE INDEX "Resource_companyId_categorie_idx" ON "Resource"("companyId", "categorie");
CREATE INDEX "Resource_companyId_statut_idx" ON "Resource"("companyId", "statut");
