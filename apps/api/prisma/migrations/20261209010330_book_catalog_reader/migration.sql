ALTER TABLE "Book"
  ADD COLUMN "isbn13" TEXT,
  ADD COLUMN "publicationYear" INTEGER,
  ADD COLUMN "subjects" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN "sourceName" TEXT NOT NULL DEFAULT 'Bobby Smart Kids',
  ADD COLUMN "sourceId" TEXT,
  ADD COLUMN "sourceUrl" TEXT,
  ADD COLUMN "license" TEXT,
  ADD COLUMN "content" JSONB;

DROP INDEX IF EXISTS "Book_status_language_idx";
CREATE INDEX "Book_status_language_title_id_idx" ON "Book"("status", "language", "title", "id");
CREATE INDEX "Book_status_language_ageMin_ageMax_idx" ON "Book"("status", "language", "ageMin", "ageMax");
CREATE INDEX "Book_isbn13_idx" ON "Book"("isbn13");
CREATE INDEX "Book_sourceName_idx" ON "Book"("sourceName");
CREATE UNIQUE INDEX "Book_sourceId_key" ON "Book"("sourceId");
