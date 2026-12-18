# Tasks

Work in order, one task per AI turn, following the protocol in `AGENTS.md`: **short plan, tests first, minimal implementation, run everything, explain the result, update docs.**

Refs: FR/NFR/AC from `01-spec.md`; D-n from `02-plan.md`.

---

## Task 0: Scaffold and toolchain
**Refs:** constitution, D-12, NFR-3
**Do:** npm project; pinned compatible Nest packages, `sequelize`, `sequelize-typescript`, `mysql2`, `class-validator`, `class-transformer`, `@nestjs/config`; dev: Jest, ts-jest, supertest, TypeScript; `tsconfig` (strict, decorators), `nest-cli.json`, Jest with separate unit and MySQL HTTP integration projects, `.gitignore`, `.env.example`, and fail-closed integration-test database configuration restricted to `ecommerce_test`.
**Test safety:** test setup must reject every database name except exactly `ecommerce_test` before connecting or running schema setup. It must reject `ecommerce` and any other configured name.
**Done when:** `npm run build` passes, a trivial unit test runs without MySQL, the integration harness starts against MySQL when available, and its safety check rejects any database name other than `ecommerce_test` before a database operation.
## Task 1: Database, Docker and model
**Refs:** spec section 3, D-4, D-5, D-8, D-11, NFR-3
**Do:** SQL schema defined once and applied to `ecommerce` and `ecommerce_test` (`productToken` with `utf8mb4_bin`); `docker-compose.yml` with MySQL only; `Product` model (`timestamps: false`, attribute and creation-attribute types; `price` typed as a string); `AppModule` with `SequelizeModule.forRootAsync` reading env vars; `synchronize` off.
**Tests first:** integration check that the app connects to `ecommerce_test`, the table exists, and `sku-1` and `SKU-1` can both be inserted while an exact duplicate fails. Every integration setup path must reject a database name other than `ecommerce_test` before connecting or applying schema.
**Done when:** Docker MySQL starts, the connection test passes. **Confirm Docker works on your machine today.** This is the main schedule risk.
## Task 2: Validation foundation
**Refs:** FR-6, D-3, D-9, NFR-1
**Do:** `configureApp()` with the global `ValidationPipe`; `CreateProductDto`, `UpdateStockDto`, `PaginationQueryDto` with all FR-6 rules (including trim then reject empty).
**Tests first:** DTO unit tests via `plainToInstance` and `validate`: one passing case and one failing case per rule.
**Done when:** every row of the FR-6 table is covered.
## Task 3: Create product
**Refs:** FR-1 (AC-1.1 to 1.6), D-2, D-4, NFR-2
**Do:** `ProductsService.create`, `ProductsController.create`, `ProductsModule`; map `UniqueConstraintError` to `ConflictException`.
**Tests first:** service unit (success, conflict mapped, other errors rethrown); integration (201 with string price, 409, case-sensitive tokens, 400 listing all errors, unknown property, missing stock).
## Task 4: Get product
**Refs:** FR-3
**Do:** `findOne` with `NotFoundException`; `ParseIntPipe` on the route.
**Tests first:** service (found, not found); integration (200, 404 message, 400 for `abc`).
## Task 5: List products with pagination
**Refs:** FR-2, D-7
**Do:** `findAll` with `findAndCountAll`, offset `(page-1)*limit`, `ORDER BY id`, meta with `totalPages`.
**Tests first:** service (arguments, meta maths, empty); integration (defaults, page 3, beyond last page, invalid params).
## Task 6: Update stock
**Refs:** FR-4, D-6
**Do:** `updateStock` (find, then update only `stock`); `PATCH :id/stock`.
**Tests first:** service (updates only stock, 404); integration (200, zero allowed, 400 for negative/float/missing, 400 for extra property, 404).
## Task 7: Delete product
**Refs:** FR-5
**Do:** `remove` using the `destroy` row count; `204` via `@HttpCode`.
**Tests first:** service (1 row resolves, 0 rows is 404); integration (204 then 404, unknown 404, token reusable after delete).
## Task 8: Add an optional product image URL
**Refs:** FR-1 (AC-1.1, AC-1.7), FR-6 `imageUrl`, D-15
**Do:** add nullable `imageUrl` to the SQL schema, an additive SQL migration for existing databases, the Sequelize model, and `CreateProductDto`. It must trim and accept only absolute HTTP(S) URLs of at most 2,048 characters. All product responses include the string or `null`; stock updates do not change it.
**Tests first:** DTO tests for omitted, valid trimmed, non-HTTP(S), malformed, and overlength values; real-MySQL HTTP tests for create/get/list persistence, `null` when omitted, validation failure, and preservation after a stock update.
**Done when:** the migration has been applied to `ecommerce_test`, all affected acceptance criteria pass against real MySQL, and the schema and API contract remain backward compatible for clients omitting `imageUrl`.
## Task 9: Review pass (keep it short)
**Refs:** NFR-1, NFR-2, quality bar
**Do:** ask the AI to audit the code against the spec: every AC mapped to a test (table in `DECISIONS.md`), consistent error shape, no `any`, nothing leaked. Run coverage once.
## Task 10: README
**Refs:** NFR-5, NFR-6
**Do:** README with setup (`docker compose up`, env, run, test commands), endpoint table, **real** captured requests and responses (run the app, don't invent them), design decisions, limitations and next steps.
**Done when:** each curl example behaves exactly as written.
Swagger/OpenAPI is outside v1 scope (D-13).

## Frontend catalogue increment (after the backend tasks)

**Refs:** UI-1 to UI-5, D-16. Existing manual work is an in-progress starting point, not evidence that acceptance criteria are complete.

1. **Catalogue and detail (UI-1, UI-2, UI-5):** specify and add automated tests, then complete the read-only pages and configuration. Verify list, empty list, detail and 404.
2. **Pagination (UI-3):** test missing, invalid and valid page parameters and navigation boundaries; implement any missing links.
3. **Loading and errors (UI-4):** test loading, unexpected errors and retry; complete the route states.
4. **Verification and documentation (UI-1 to UI-5):** run the frontend build and automated tests, backend build and applicable tests; record real results and limitations. Request approval before adding any test dependency. Update the README as needed.
