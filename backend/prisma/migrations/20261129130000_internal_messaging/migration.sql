CREATE TABLE "Message" (
    "id" SERIAL NOT NULL,
    "companyId" INTEGER NOT NULL,
    "senderId" INTEGER NOT NULL,
    "recipientId" INTEGER NOT NULL,
    "sujet" VARCHAR(160) NOT NULL,
    "contenu" VARCHAR(10000) NOT NULL,
    "luAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Message_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "Message_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Message_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Message_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "Message_companyId_recipientId_createdAt_idx" ON "Message"("companyId", "recipientId", "createdAt");
CREATE INDEX "Message_companyId_senderId_createdAt_idx" ON "Message"("companyId", "senderId", "createdAt");
