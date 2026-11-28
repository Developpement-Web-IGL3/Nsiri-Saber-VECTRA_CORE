CREATE TYPE "UserRole" AS ENUM ('ADMIN', 'PDG', 'CHEF_EQUIPE', 'EMPLOYE');
CREATE TYPE "UserStatus" AS ENUM ('EN_ATTENTE', 'ACTIF', 'SUSPENDU');

CREATE TABLE "Company" (
    "id" SERIAL NOT NULL,
    "nom" VARCHAR(120) NOT NULL,
    "slug" VARCHAR(140) NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Company_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "nomComplet" VARCHAR(100) NOT NULL,
    "username" VARCHAR(40) NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "passwordHash" VARCHAR(255) NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'EMPLOYE',
    "status" "UserStatus" NOT NULL DEFAULT 'EN_ATTENTE',
    "companyId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "User_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "User_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "Company_slug_key" ON "Company"("slug");
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE INDEX "User_companyId_status_idx" ON "User"("companyId", "status");
