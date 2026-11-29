-- Keep tenant membership consistent even if a future write path omits a tenant filter.
CREATE UNIQUE INDEX "User_id_companyId_key" ON "User"("id", "companyId");

ALTER TABLE "Resource" DROP CONSTRAINT "Resource_createdById_fkey";
ALTER TABLE "Resource"
  ADD CONSTRAINT "Resource_createdById_companyId_fkey"
  FOREIGN KEY ("createdById", "companyId")
  REFERENCES "User"("id", "companyId")
  ON DELETE NO ACTION ON UPDATE CASCADE;

ALTER TABLE "Message" DROP CONSTRAINT "Message_senderId_fkey";
ALTER TABLE "Message" DROP CONSTRAINT "Message_recipientId_fkey";
ALTER TABLE "Message"
  ADD CONSTRAINT "Message_senderId_companyId_fkey"
  FOREIGN KEY ("senderId", "companyId")
  REFERENCES "User"("id", "companyId")
  ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Message"
  ADD CONSTRAINT "Message_recipientId_companyId_fkey"
  FOREIGN KEY ("recipientId", "companyId")
  REFERENCES "User"("id", "companyId")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "User" DROP CONSTRAINT "User_companyId_fkey";
ALTER TABLE "User"
  ADD CONSTRAINT "User_companyId_fkey"
  FOREIGN KEY ("companyId")
  REFERENCES "Company"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
