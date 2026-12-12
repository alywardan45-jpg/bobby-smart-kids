# Book catalog and in-app reading

The catalog stores searchable book metadata separately from reader content. The public books endpoint returns paged metadata only; `/books/:id` returns the book's ordered text sections and the selected child's saved reading position. The web reader is at `/books/:id` and saves progress only when the child advances or finishes a book.

## Bulk import

`apps/api/prisma/import-books.ts` accepts UTF-8 JSON Lines. It inserts in small PostgreSQL batches, deduplicates on a namespaced source ID, and defaults every import to `DRAFT`. It does not fetch or scrape source websites. Every row must include an attribution URL, a license (or a documented dataset-level license), child age band, reading level, language, and at least one text section. Individual JSON lines may not exceed 16 MiB.

Example row shape (replace values with verified source data):

```json
{"sourceId":"provider-work-id","title":"Title","author":"Author","description":"Short description","category":"Stories","ageMin":6,"ageMax":9,"readingLevel":2,"language":"en","isbn13":"9780000000002","publicationYear":2020,"subjects":["adventure"],"sourceUrl":"https://example.org/books/provider-work-id","license":"CC BY 4.0","content":[{"heading":"Chapter 1","text":"Licensed book text goes here."}]}
```

Validate the file first without changing any database rows (from `apps/api`):

```sh
BOOKS_IMPORT_DRY_RUN=true \
BOOKS_IMPORT_FILE=/absolute/path/catalog.jsonl \
BOOKS_IMPORT_SOURCE="Verified dataset name" \
BOOKS_IMPORT_LICENSE="Exact dataset license/rights note" \
npm run catalog:import
```

After reviewing the dry-run output, run the same command without `BOOKS_IMPORT_DRY_RUN`. Do this only against the intended database after the schema migration has been applied and Prisma Client is generated.

Draft imports are not visible to children. Publishing an entire batch is intentionally gated and should be used only after rights and child-suitability review:

```sh
BOOKS_IMPORT_STATUS=PUBLISHED \
BOOKS_IMPORT_RIGHTS_REVIEWED=true \
BOOKS_IMPORT_CHILD_REVIEWED=true \
BOOKS_IMPORT_FILE=/absolute/path/reviewed-catalog.jsonl \
BOOKS_IMPORT_SOURCE="Verified dataset name" \
BOOKS_IMPORT_LICENSE="Exact dataset license/rights note" \
npm run catalog:import
```

The importer's per-row `license` takes precedence over `BOOKS_IMPORT_LICENSE`. Existing source IDs are skipped rather than overwritten, so an import can be safely retried after interruption. Review counts and duplicate counts in the final output; never infer that a metadata record grants a right to redistribute its full text.

## Source and rights notes

- **Open Library**: catalog metadata can be downloaded in monthly data dumps; its API documentation says the live API is not intended as a bulk backend. Metadata is not the same as an ebook license or permission to redistribute full text. See [API usage](https://openlibrary.org/developers/api) and [using Open Library data](https://openlibrary.org/help/faq/using).
- **Project Gutenberg**: publishes machine-readable catalog metadata and texts, but its terms explain that public-domain status is jurisdiction-specific and permissions for copyrighted books do not automatically transfer. Curate age suitability and rights per title and target country before publishing. See [offline catalogs](https://www.gutenberg.org/ebooks/offline_catalogs.html) and [license policy](https://www.gutenberg.org/policy/license.html).
- **Wikisource**: text transcriptions commonly require attribution and share-alike treatment; verify the license attached to each work and retain contributor/source attribution. A public-domain source work does not imply that every transcription has identical rights or that every work is appropriate for children. See [Wikimedia dump licensing](https://dumps.wikimedia.org/legal.html).

Do not claim that the application contains 200,000 readable, child-reviewed books until a real licensed dataset has been imported, rights checked, and age suitability reviewed. Metadata-only records without `content` show a clear “full text unavailable” state in the reader and are not counted as readable books by this feature.
