CREATE TYPE "TaskStatus" AS ENUM ('TODO', 'IN_PROGRESS', 'BLOCKED', 'DONE');
CREATE TYPE "TaskPriority" AS ENUM ('LOW', 'NORMAL', 'HIGH', 'URGENT');

CREATE TABLE "Task" (
    "id" SERIAL NOT NULL,
    "companyId" INTEGER NOT NULL,
    "title" VARCHAR(160) NOT NULL,
    "description" VARCHAR(2000),
    "status" "TaskStatus" NOT NULL DEFAULT 'TODO',
    "priority" "TaskPriority" NOT NULL DEFAULT 'NORMAL',
    "dueAt" TIMESTAMP(3) NOT NULL,
    "assignedToId" INTEGER NOT NULL,
    "createdById" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Task_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Task_companyId_createdById_status_idx" ON "Task"("companyId", "createdById", "status");
CREATE INDEX "Task_companyId_assignedToId_status_idx" ON "Task"("companyId", "assignedToId", "status");
CREATE INDEX "Task_companyId_dueAt_idx" ON "Task"("companyId", "dueAt");

ALTER TABLE "Task"
    ADD CONSTRAINT "Task_companyId_fkey"
    FOREIGN KEY ("companyId") REFERENCES "Company"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Task"
    ADD CONSTRAINT "Task_assignedToId_companyId_fkey"
    FOREIGN KEY ("assignedToId", "companyId") REFERENCES "User"("id", "companyId")
    ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Task"
    ADD CONSTRAINT "Task_createdById_companyId_fkey"
    FOREIGN KEY ("createdById", "companyId") REFERENCES "User"("id", "companyId")
    ON DELETE CASCADE ON UPDATE CASCADE;
