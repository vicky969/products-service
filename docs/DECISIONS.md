# Decisions log

Append-only. One entry whenever something is decided, changed, or goes wrong.

Format:

```
## YYYY-MM-DD  <short title>
- Context / Decision / Alternatives / Why / Spec or plan changes
```

---

## 2026-11-17  Start: first draft of the spec and plan
- Context: spec and plan drafted with AI from the Scalapay brief.
- Decision: initial decisions D-1 to D-11, with defaults for four open questions.

## 2026-11-18  Reviewed 19 decisions with a second AI assistant and approved them
- Context: asked another AI assistant to review the draft and recommend decisions, then approved all 19 myself so I could stop refining documents and start building.
- Decisions: field types, timestamps omitted, stock-only update, case-sensitive token uniqueness, token reuse after hard delete, stock required with no default; pagination and error contract; trim and reject empty; token character set; price returned as a string; SQL schema as the single source with `sync` off; Docker Compose MySQL for tests; unit plus HTTP integration tests against real MySQL; Swagger deferred; Compose runs MySQL only; built-in logger with generic 500s; pinned but non-constitutional versions; no mandatory approval pause after each task; `AGENTS.md` for Codex with tool-neutral README.
- Changes made while applying them (explain these):
  - Case-sensitive uniqueness needs a **binary collation** (`utf8mb4_bin`) on `productToken`, because MySQL's default collations are case-insensitive. Added to spec section 3 and plan D-5.
  - Real-MySQL integration tests mean tests need Docker running. Noted as a risk, with Task 1 confirming Docker on day one.
  - Error body is Nest's standard shape (`statusCode`, `message`, plus an `error` label) rather than a hand-rolled `{ statusCode, message }`, to avoid writing a custom exception filter.
  - Approval pauses removed after each task, but the AI still stops for hard-rule situations (new dependency, ambiguous spec, stack change). Explain-back questions stay, non-blocking.
  - Drill 7 reversed to match the new collation decision.
- Alternatives: see the plan.
- Spec/plan changes: `01-spec.md` v2, `02-plan.md` (D-1 to D-14), constitution, tasks, `AGENTS.md`, drills.

## 2026-11-18  Approved consistency corrections
- Context: reviewed v2 against the approved Scalapay assignment and corrected cross-document inconsistencies without reopening the 19 approved design decisions.
- Decision: price input and output are decimal strings; validate decimal syntax and the `DECIMAL(10,2)` range, persist as MySQL `DECIMAL(10,2)`, and never convert monetary values to JavaScript `Number`.
- Decision: stock is MySQL `INT UNSIGNED` with no default. Its database range is 0-4,294,967,295; the API accepts 0-2,147,483,647.
- Decision: unit coverage consists of service tests with a mocked model and DTO validation tests. HTTP integration tests use real MySQL in Docker Compose and only `ecommerce_test`; setup fails before connecting or applying schema if another database name is selected. Controller unit tests are not required.
- Decision: Swagger/OpenAPI is outside v1 scope. Change drills are optional interview practice and outside v1 implementation scope.
- Decision: README documentation and examples replace the obsolete comparison instruction referencing a separate reference build.
- Spec/plan/task changes: updated `01-spec.md`, `02-plan.md`, `03-tasks.md`, `AGENTS.md`, `README.md`, and `04-change-drills.md` to match these decisions.

## 2026-11-20  Approved optional product image URL

- Context: the catalogue needs an image URL stored with each product.
- Decision: add a nullable `imageUrl` column and expose it as an optional create field. It is trimmed, must be an absolute HTTP(S) URL of at most 2,048 characters, and returns as its value or `null` on every product response. It cannot be changed through the v1 stock-only update endpoint.
- Why: this is backward compatible for existing clients and preserves products that do not have an image, while keeping image hosting outside this small catalogue service.
- Alternatives: a required field would break existing create requests; binary uploads require storage, size, and security design that is out of scope; an image-update endpoint exceeds the stock-only update contract.
- Schema evolution: update `db/init.sql` for fresh databases and add an additive raw SQL migration for existing databases. Sequelize synchronization remains disabled.
- Spec/plan/task changes: `01-spec.md` v3, `02-plan.md` D-15, and new Task 8.

## Things that went wrong (fill in as you build)

Historical observations from a prior/reference build. These are not established compatibility facts; independently verify each against this workspace and its current dependency versions before relying on it:

- A prior build reportedly found a Nest major version incompatible with its Jest setup. Exact versions, error and cause require verification.
- A prior build reportedly found a TypeScript version incompatible with ts-jest. Exact versions, error and cause require verification.
- A prior build reportedly encountered Sequelize model typing friction with `Model<Product>`. The code and type definitions need verification before treating the reported cause or fix as established.

## AC-to-test traceability

| Requirement | Test file and test name |
| --- | --- |
| AC-1.1 | `test/e2e/products.e2e-spec.ts` — creates a product with its price returned as a decimal string |
| AC-1.2 | `test/e2e/products.e2e-spec.ts` — returns a conflict for an exact duplicate product token |
| AC-1.3 | `test/e2e/products.e2e-spec.ts` — treats product tokens as case-sensitive |
| AC-1.4 | `test/e2e/products.e2e-spec.ts` — reports all validation errors for an invalid request body |
| AC-1.5 | `test/e2e/products.e2e-spec.ts` — rejects unknown request properties |
| AC-1.6 | `test/e2e/products.e2e-spec.ts` — rejects a create request with missing stock; `test/unit/validation-foundation.spec.ts` — requires every create product field, including stock |
| AC-2.1 | `test/e2e/products.e2e-spec.ts` — uses the default page and limit when listing products |
| AC-2.2 | `test/e2e/products.e2e-spec.ts` — default and third-page listing tests assert `data` and all pagination metadata |
| AC-2.3 | `test/e2e/products.e2e-spec.ts` — default and third-page listing tests assert ascending ID order |
| AC-2.4 | `test/e2e/products.e2e-spec.ts` — returns an empty page beyond the last page with the correct total |
| AC-2.5 | `test/e2e/products.e2e-spec.ts` — rejects invalid page and limit values |
| AC-2.6 | `test/unit/products.service.spec.ts` — returns empty data and zero total pages when no products exist; `test/e2e/products.e2e-spec.ts` — returns empty data and zero pagination totals when there are no products |
| AC-3.1 | `test/e2e/products.e2e-spec.ts` — retrieves a product by its id |
| AC-3.2 | `test/e2e/products.e2e-spec.ts` — returns the not found message for an unknown product id |
| AC-3.3 | `test/e2e/products.e2e-spec.ts` — rejects a non-integer product id |
| AC-4.1 | `test/e2e/products-stock.e2e-spec.ts` — updates stock and leaves the other product fields unchanged |
| AC-4.2 | `test/e2e/products-stock.e2e-spec.ts` — allows stock to be set to zero |
| AC-4.3 | `test/e2e/products-stock.e2e-spec.ts` — rejects negative, non-integer, and missing stock values |
| AC-4.4 | `test/e2e/products-stock.e2e-spec.ts` — rejects properties other than stock in an update request |
| AC-4.5 | `test/e2e/products-stock.e2e-spec.ts` — returns not found when updating an unknown product id |
| AC-5.1 | `test/e2e/products-delete.e2e-spec.ts` — returns no content after deleting a product, and the product is then not found |
| AC-5.2 | `test/e2e/products-delete.e2e-spec.ts` — returns not found when deleting an unknown product id |
| AC-5.3 | `test/e2e/products-delete.e2e-spec.ts` — allows a deleted product token to be reused |
| FR-6 productToken | `test/unit/validation-foundation.spec.ts` — trims and accepts allowed characters; rejects non-string, empty after trimming, overlength, and invalid characters |
| FR-6 name | `test/unit/validation-foundation.spec.ts` — trims and accepts a valid name; rejects non-string, empty after trimming, and overlength values |
| FR-6 price | `test/unit/validation-foundation.spec.ts` — accepts decimal-string boundaries and rejects numbers, leading zeroes, excess precision, exponent notation, and out-of-range values |
| FR-6 stock | `test/unit/validation-foundation.spec.ts` — accepts valid integer boundaries and rejects negative, fractional, string, and over-limit values for stock updates; create endpoint tests cover invalid and missing stock |
| FR-6 page and limit | `test/unit/validation-foundation.spec.ts` — verifies defaults, query transformation, integer rules, and bounds |
| FR-6 :id | `test/e2e/products.e2e-spec.ts` — rejects a non-integer product id |
| NFR-1 validation and known errors | `test/e2e/products.e2e-spec.ts` and `test/e2e/products-stock.e2e-spec.ts` — exercise validation, conflict, and not-found response bodies |
| NFR-1 unexpected errors | `test/e2e/products.e2e-spec.ts` — returns a generic error body for unexpected failures without exposing database details; verifies the required 500 `error` label, excludes SQL details from the response, and confirms details reach the server logger. |
| NFR-2 | `test/e2e/products.e2e-spec.ts` — allows only one of two concurrent creates for a product token |
| NFR-3 and NFR-4 | `test/e2e/scaffold.e2e-spec.ts` — connects to `ecommerce_test`; `test/unit/database-safety.spec.ts` — accepts only `ecommerce_test`; `test/e2e/database-safety.setup.cjs` and `scripts/run-e2e-tests.cjs` enforce the database guard before tests connect |
| NFR-6 unexpected-error logging | `test/e2e/products.e2e-spec.ts` — confirms unexpected error details are passed to the server logger. |

## 2026-11-18  Task 0 scaffold and verified toolchain

- Decision: pinned NestJS 11.2.11, Nest CLI 11.0.24, TypeScript 5.9.3, Sequelize 6.37.7, Jest 29.7.0, and the remaining direct dependencies at the exact versions in `package.json` and `package-lock.json`.
- Database safety: `scripts/run-e2e-tests.cjs` rejects any `E2E_DB_NAME` other than exactly `ecommerce_test` before spawning Jest. The negative unit test verified rejection for `ecommerce`.
- Verification: `npm run build` passed; `npm test` passed (2 suites, 2 tests); `npm run test:e2e` passed (1 suite, 1 test) with `E2E_DB_NAME=ecommerce_test`. The Task 0 integration harness is only a scaffold smoke test; MySQL was not connected or exercised because database wiring is Task 1.
- Audit: `npm audit` reported 48 vulnerabilities (3 moderate, 45 high). No audit fixes or version changes were applied.

## 2026-11-19  Task 1 database, model and integration checks

- Decision: keep `db/init.sql` as the sole schema definition and create `ecommerce_test.products` with `CREATE TABLE ... LIKE ecommerce.products`; grant the app user access to the isolated test database. Compose runs MySQL only and uses environment-provided passwords.
- Decision: define `ProductAttributes` and `ProductCreationAttributes` explicitly; `price` is a string so Sequelize's DECIMAL value is not represented as a JavaScript number. The model has `timestamps: false`, and app configuration has `synchronize: false`.
- Safety test adjustment: the unit test now exercises the same pure database-name predicate used by the runner. The prior subprocess-based test could not spawn Node under this environment (`EPERM`), causing a null subprocess status; the runner still validates the database name before starting Jest, and the Jest setup pins `DB_NAME` before loading the app.
- Verification: build and both unit test commands passed. The MySQL integration suite started but all four checks failed before executing because MySQL rejected the app connection from host `172.21.0.1` (`Host ... is not allowed to connect`). Docker CLI reports the engine pipe is unavailable to this session. No Docker volume was removed or modified.

## 2026-11-19  Task 1 connection diagnosis follow-up

- Docker status: `products-service-sdd-mysql-1` is running and reports `healthy`, with `127.0.0.1:3306` published. The Docker engine was reachable after requesting elevated access.
- Configuration finding: there is no local `.env`; `DB_PASSWORD` and `MYSQL_ROOT_PASSWORD` are unset in the workspace environment. `.env.example` is only a template. Compose cannot resolve its required password variables, while the app falls back to its configured host/user/database defaults and an empty password.
- Database access finding: the app connection is rejected by MySQL with `Host '172.21.0.1' is not allowed to connect`. Attempts to authenticate as `products_app` using the container's configured app-password variable and as `root` using its configured root-password variable were denied. Therefore the account's existence and grants on the existing data volume could not be verified. The init SQL only runs when MySQL initializes an empty data directory, so editing it does not alter the existing volume.
- Change: added an explicit `ecommerce.*` grant alongside the existing `ecommerce_test.*` grant in `db/init.sql` for future initialization, and added an E2E assertion that the Sequelize module option `synchronize` is `false`. No running container, database or volume was changed.
- Verification: `npm run build` passed; `npm test` passed (2 suites, 2 tests); `npm run test:e2e` with `E2E_DB_NAME=ecommerce_test` failed (1 suite, 5 tests) before assertions because of the MySQL host rejection; `git diff --check` passed. The MySQL schema, exact duplicate behavior, case-sensitive token behavior, DECIMAL string retrieval, and E2E synchronization assertion remain unverified against the live database.

## 2026-11-19  Task 1 fresh-volume credential verification

- Decision: generated two independent 256-bit random passwords and stored them only in the ignored local `.env`. No credential values were copied to tracked files, logs, or test output.
- Decision: kept the original container and `products-service-sdd_mysql_data` volume intact. Set the local Compose project to `products-service-sdd-fresh` and its host port to `3307`, creating a separate fresh volume rather than resetting or deleting existing data.
- Verification: rendered Compose configuration matched both `.env` passwords and the configured app user; the fresh container became healthy. Root authentication succeeded. Read-only metadata confirmed `products_app@%` exists with privileges on both `ecommerce` and `ecommerce_test`; the `.env` app credential connected to each database. Both databases have the `products` table.
- Verification: `npm run test:e2e` with `E2E_DB_NAME=ecommerce_test` passed (1 suite, 5 tests), covering test-database connection, timestamps disabled, synchronization disabled, schema columns/types, case-sensitive `sku-1`/`SKU-1` uniqueness and exact-duplicate rejection, and DECIMAL string persistence/retrieval.
- Status: the old container/volume remains running and untouched; the local app/Compose configuration now targets the separately initialized fresh project. Passwords were not changed after its initialization.

## 2026-11-19  Task 2 validation foundation

- Decision: `configureApp()` registers Nest's global `ValidationPipe` with `whitelist`, `forbidNonWhitelisted` and `transform`; `main.ts` uses this shared setup. DTOs trim only the product token and name, preserve price as a decimal string, and transform pagination query values to numbers.
- Test coverage: unit tests cover the FR-6 rules for create/update DTO values and pagination defaults and boundaries, plus the shared pipe's rejection of unknown properties and query-string transformation. The FR-6 `:id` integer validation coverage was deliberately deferred to Task 4, which assigns `ParseIntPipe` and the invalid `abc` route test; Task 4 now covers it. No API routes, controllers or service logic were added in Task 2.
- Verification: `npm run build` passed; `npm test` passed (3 suites, 40 tests); direct `npm run test:e2e` without `E2E_DB_NAME` was refused by the fail-closed guard; `npm run test:e2e` with `E2E_DB_NAME=ecommerce_test` passed (1 suite, 5 MySQL tests). The latter rechecked Task 1's live database assumptions after the application bootstrap change.

## 2026-11-19  Task 3 create product

- Decision: create attempts go directly to the database unique index; `UniqueConstraintError` maps to HTTP 409 with the FR-1 message, while unexpected persistence errors are rethrown for Nest's server-side error handling.
- Test coverage: service unit tests cover success, conflict mapping, and rethrowing other errors. MySQL HTTP integration tests cover AC-1.1 through AC-1.6 and NFR-2, including decimal-string responses, exact duplicate rejection, case-distinct tokens, simultaneous duplicate creates, aggregated validation failures, unknown properties, and missing stock.
- Verification: `npm run build` passed; `npm test` passed (4 suites, 43 tests); `npm run test:e2e` with `E2E_DB_NAME=ecommerce_test` passed (2 suites, 12 tests) against real MySQL; `git diff --check` passed.

## 2026-11-19  Task 4 get product

- Decision: `GET /products/:id` passes the route value through Nest's `ParseIntPipe`; the service looks up the parsed id and throws `NotFoundException` with the FR-3 message when no row exists.
- Test coverage: service unit tests cover found and not-found results. MySQL HTTP integration tests cover 200 for an existing product, the specified 404 message for an unknown id, and 400 for `/products/abc`, covering the deferred FR-6 `:id` integer rule.
- Verification: `npm run build` passed; `npm.cmd test` passed (4 suites, 45 tests); `npm.cmd run test:e2e` with `E2E_DB_NAME=ecommerce_test` passed against real MySQL (2 suites, 15 tests); `git diff --check` passed. One parallel unit-test invocation could not resolve the installed `uid` package, and the PowerShell `npm test` wrapper once exited with `Could not determine Node.js install directory`; `npm ls uid` confirmed `uid@2.0.2` is present, and the standalone `npm.cmd test` run passed.

## 2026-11-19  Task 5 product listing with pagination

- Decision: `ProductsService.findAll` uses `findAndCountAll` with offset `(page - 1) * limit` and ascending `id` order. It returns the current page plus total, page, limit, and ceiling-based total page count; an empty result has zero total pages.
- Test coverage: service unit tests verify query options, page metadata, and the empty result. MySQL HTTP tests cover default pagination, page 3 ordering, a page beyond the last page, and invalid page/limit values (FR-2 AC-2.1 through AC-2.6).
- Verification: `npm.cmd run build` passed; `npm.cmd test` passed (3 suites, 46 tests); `npm.cmd run test:e2e` with `E2E_DB_NAME=ecommerce_test` passed against real MySQL (2 suites, 25 tests).

## 2026-11-19  Task 6 stock update

- Decision: stock updates are absolute values. The service finds the product, changes only `stock`, and saves with `fields: ['stock']`. This preserves the other columns; as D-6 records, concurrent read-then-write updates remain last-write-wins, and an order flow would need an atomic conditional decrement.
- Test coverage: service unit tests verify the persisted field list and 404 behavior. MySQL HTTP tests cover successful updates with other fields unchanged, zero stock, negative/fractional/missing values, extra properties, and unknown ids (FR-4 AC-4.1 through AC-4.5).
- Verification: `npm.cmd run build` passed; `npm.cmd test` with `NODE_OPTIONS=--max-old-space-size=1024` passed (3 suites, 48 tests); `npm.cmd run test:e2e` with `E2E_DB_NAME=ecommerce_test` and the same Node heap setting passed against real MySQL (3 suites, 32 tests). Sandboxed Jest runs initially hit Node out-of-memory during compilation; the guarded E2E run passed outside the sandbox. `git diff --check` passed.

## 2026-11-19  Task 7 delete product

- Decision: `ProductsService.remove` performs a hard delete and uses the affected-row count to distinguish success from an unknown id; it does not issue a separate lookup. The controller returns 204 with no response body.
- Test coverage: service tests verify one deleted row resolves and zero rows returns 404. MySQL HTTP tests verify 204 followed by 404, 404 for an unknown id, and successful reuse of a deleted product token (FR-5 AC-5.1 through AC-5.3).
- Verification: `npm.cmd run build` passed; `npm.cmd test` with `NODE_OPTIONS=--max-old-space-size=1024` passed (3 suites, 50 tests); `npm.cmd run test:e2e` with `E2E_DB_NAME=ecommerce_test` and the same Node heap setting passed against real MySQL (4 suites, 35 tests). The sandbox denied the MySQL E2E connection with EACCES on port 3307, so the guarded E2E run was repeated outside the sandbox and passed.

## 2026-11-19  Task 8 implementation review

- Review: the implemented routes and FR-6 validation rules match the approved scope; MySQL integration coverage exercises product persistence, pagination, stock update and deletion. No production or test TypeScript `any` types, SQL/stack response construction, or credential exposure were found. `.env` is ignored and untracked; `.env.example` is the only tracked environment file.
- Finding: Nest's default handler for an unexpected exception returns the generic 500 message and logs the exception, so SQL details and stack traces are not sent in the response. Its response omits the `error` label required by NFR-1, and no HTTP test currently verifies unexpected-error response/log behavior. This remains outstanding for review; no exception filter or behavior change was introduced in this audit.
- Verification: `npm.cmd run build` passed. `npm.cmd test -- --coverage` passed (3 suites, 50 tests); reported 100% statements, branches, functions, and lines for files included in unit coverage. `npm.cmd run test:e2e` initially could not reach local MySQL inside the sandbox (`EACCES` to `127.0.0.1:3307`); the same guarded run with `E2E_DB_NAME=ecommerce_test` passed outside the sandbox (4 suites, 35 tests) against MySQL. `git diff --check` passed before this documentation update; it was rerun after the update.

## 2026-11-19  Task 8 review findings addressed

- Resolution: this follow-up closes the NFR-1 gap recorded in the earlier Task 8 review entry.
- Change: added `AppExceptionFilter` to the shared application setup. It preserves Nest `HttpException` responses; unexpected failures are logged with server-side details and return `statusCode`, a generic `message`, and the required `error` label. No exception detail is included in the response.
- Test coverage: the MySQL HTTP suite injects an unexpected error containing SQL-like details and verifies the 500 body, absence of those details from the response, and server logging. An empty-table HTTP test verifies `data: []` and `{ total: 0, page: 1, limit: 10, totalPages: 0 }`; the test runner's existing fail-closed guard restricts the suite to `ecommerce_test`.
- Verification: `npm.cmd run build` passed; `npm.cmd test` passed (3 suites, 50 tests); `npm.cmd run test:e2e` with `E2E_DB_NAME=ecommerce_test` passed against MySQL (4 suites, 37 tests). `git diff --check` was run after this documentation update.

## 2026-11-19  Security enhancement S1 HTTP headers

- Decision: use direct `helmet@8.3.0` middleware in shared `configureApp()` rather than add `@nestjs/helmet`. The application already uses Nest's Express adapter, so direct official middleware is sufficient and avoids an unnecessary wrapper dependency.
- Decision: apply a restrictive JSON-API CSP, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, and a restrictive `Permissions-Policy`; leave HSTS disabled for local HTTP development. Production HSTS requires a separately verified HTTPS/proxy deployment decision.
- Test coverage: guarded MySQL HTTP tests cover the headers and unchanged contracts for 200, validation 400, 404, and generic 500 responses. S2 correlation IDs, S3 structured/redacted logging, S4 consolidation, and JWT authentication remain out of scope for this task.

## 2026-12-09  Security enhancement S2 request IDs

- Decision (SEC-3): accept 1–128 ASCII letters, digits, hyphens and underscores; otherwise generate a UUID with Node crypto. The bounded allowlist reduces log-injection risk; response-local storage makes the ID available to later logging without changing JSON bodies.
- Tests: unit cases cover valid boundary, missing, malformed and oversized values. Guarded HTTP cases cover propagation and representative success and error paths; HTTP verification remains outstanding because MySQL refused connections and Docker's engine was unavailable.
- Verification: `npm.cmd run build` passed; `npm.cmd test -- --coverage` passed (4 suites, 61 tests; overall 83.83% statements, 83.33% branches, 77.77% functions, 82.41% lines). `E2E_DB_NAME=ecommerce_test npm run test:e2e` failed with connection refused on 127.0.0.1:3307. No database was altered deliberately.

## 2026-12-09  Image URL regression and S2 verification

- AC-1.1 and FR-6: Sequelize now initializes an omitted nullable `imageUrl` to `null`, ensuring the create response includes the field. This does not change the SQL schema. The MySQL schema test now checks the approved nullable `VARCHAR(2048)` column.
- Verification: `npm.cmd run build` passed; `npm.cmd test -- --coverage` passed (4 suites, 61 tests; 83.83% statements, 83.33% branches, 77.77% functions, 82.41% lines). The guarded `npm.cmd run test:e2e` with `E2E_DB_NAME=ecommerce_test` passed against MySQL (5 suites, 48 tests), including SEC-3 HTTP checks. The additive image URL migration was applied only to `ecommerce_test` before the run.

## 2026-12-10  Security enhancement S3 safe logging

- SEC-4 and SEC-5: retain Nest Logger and construct allowlisted completion and unexpected-error records. Known product paths with bounded numeric IDs are retained; unrecognised paths become `[unmatched]`, preventing caller-controlled path values from leaking. Error categories are fixed instead of using exception names or messages, which can contain sensitive data. This reduces diagnostic detail but retains correlation and timing.
- Tests cover omission of sensitive headers, nested body values, query strings, SQL-like errors and raw stacks; guarded HTTP tests cover correlated records and unchanged generic 500 responses. The earlier assertion requiring raw server-side SQL details was replaced because S3 explicitly changes that logging contract.
- Verification: `npm.cmd run build` passed; `npm.cmd test -- --coverage` passed (6 suites, 64 tests; 92.52% statements, 86.36% branches, 90% functions, 91.91% lines); guarded MySQL `npm.cmd run test:e2e` passed (5 suites, 49 tests). Coverage remains below the 95% target.
- Follow-up verification: the SEC-5 filter unit test confirms known HTTP exceptions retain their status and response without an unexpected-error log. `npm.cmd run build` passed; `npm.cmd test -- --coverage` passed (6 suites, 65 tests; 94.39% statements, 90.9% branches, 90% functions, 93.93% lines); `E2E_DB_NAME=ecommerce_test npm.cmd run test:e2e` passed against MySQL (5 suites, 49 tests). The workflow's 95% target for each metric remains unmet overall; S3's acceptance criteria do not specify a numerical threshold.

## S4 security regression evidence

| Requirement | Evidence and limits |
| --- | --- |
| SEC-1 | `test/unit/sql-guard.spec.ts` checks production source for direct calls named `query`, `queryRaw`, or `literal`, including literal computed properties. `test/unit/products.service.spec.ts` checks structured model operations. The guard cannot resolve aliases or dynamic property names; review remains necessary. |
| SEC-2 | `test/e2e/security-headers.e2e-spec.ts` checks headers and response contracts on 200, 400, 404 and 500 paths. |
| SEC-3 | `test/unit/request-id.spec.ts` checks valid, missing, invalid and oversized IDs; `test/e2e/security-headers.e2e-spec.ts` checks propagation and representative response paths. |
| SEC-4 | `test/unit/request-logging.spec.ts` and `test/unit/app-exception-filter.spec.ts` check allowlisted records and redaction; the security-header and products E2E suites check correlated request and error records. |
| SEC-5 | `test/unit/app-exception-filter.spec.ts` and `test/e2e/products.e2e-spec.ts` check the generic 500 and absence of SQL details. |
| SEC-6 | `test/unit/validation-foundation.spec.ts` and product E2E suites check validation; `test/e2e/products.e2e-spec.ts` checks HTML-like names remain unchanged in JSON. Consumer rendering is a documented responsibility. |
| SEC-7 | Source and dependency review confirms no authentication or authorisation implementation; README and this SDD state the public-exposure prohibition. This is an operational and review control, not an automated proof of deployment isolation. |

- Decision: use the existing TypeScript parser for the SEC-1 review guard, avoiding a new dependency and ignoring comments and strings. The guard flags all matching calls for review, including benign calls, and cannot detect aliased or dynamically constructed calls. A reviewed raw SQL exception requires an explicit future change to the guard and parameterisation review.
- Verification: `npm.cmd run build` passed. `npm.cmd test -- --coverage` passed (7 suites, 68 tests; 95.16% statements, 93.54% branches, 90.9% functions, 94.73% lines, including the test guard helper). The first guarded E2E run timed out in application setup while build and coverage ran concurrently; a subsequent standalone run with `E2E_DB_NAME=ecommerce_test` passed against MySQL (5 suites, 50 tests). The 95% per-metric workflow target remains unmet for branches, functions and lines. SEC-7 deployment isolation cannot be established by repository tests.

## 2026-12-13 dependency audit gate

- The independent CI job runs `npm audit --omit=dev --audit-level=critical --offline=false`. It fails for any production critical finding, existing or new, and for audit errors. npm's output distinguishes reported vulnerabilities from registry errors. A passing check can still report high and lower findings; development dependencies are not gated by this job.
- The online audit on 2026-12-13 reported four production high entries: `@nestjs/config` through `lodash`, the affected `lodash` itself, direct `mysql2`, and direct `sequelize`. Assess reachability and approve, pin and test compatible fixes; the parent and transitive entries must not be counted as independent advisories.
- The full audit also reported a critical Windows-relevant `cross-spawn` finding in the development-only Jest dependency chain. Track and remediate it separately; the production-only gate does not cover it.
- Follow-up: raise the production gate to `high` after resolving and verifying the production high findings. Continue reviewing the full dependency audit, including development dependencies. Registry errors must be investigated and retried, not treated as clean scans.
- Local verification: the critical-threshold production audit exited 0 while reporting 4 moderate and 4 high entries; build passed, unit tests passed (7 suites, 68 tests), and guarded MySQL E2E passed (5 suites, 50 tests). The independent job and failure cases still require verification in GitHub Actions.

## 2026-12-13 production dependency remediation

- The fresh online baseline reported 4 moderate and 4 high production entries; the full tree reported 25 moderate, 4 high and 1 critical. Pin `@nestjs/config` 4.0.4 for lodash GHSA-r5fr-rjxr-66jc, `mysql2` 3.23.1 for GHSA-3f6p-5ww8-9rcr and GHSA-rgwj-5xj2-c3m3, and `sequelize` 6.37.8 for GHSA-6457-6jrx-69cr. These preserve the existing major versions and require normal compatibility verification. The lockfile now resolves lodash 4.18.1 across config, Sequelize and the Nest CLI.
- Fresh online audits after the updates report 5 moderate production entries and no production high or critical entries; the full tree reports 26 moderate, no high and 1 critical. Production paths still include `sequelize` to `uuid` and `sequelize-typescript` to `glob`; development-only `jest` to `cross-spawn` retains the Windows-relevant critical finding. Audit entries include affected parents and should not be counted as unique advisories.
- Verification: `npm.cmd run build` passed; `npm.cmd test` passed (7 suites, 68 tests); guarded MySQL `npm.cmd run test:e2e` passed with `E2E_DB_NAME=ecommerce_test` (5 suites, 50 tests). The CI threshold remains critical; raising it is a separate follow-up. No `npm audit fix --force` was run.

## 2026-12-13 development dependency cross-spawn remediation

- The fresh full online audit reported `cross-spawn` 7.0.6 as critical via `jest` → `@jest/core` → `jest-changed-files` → `execa` 5.1.1. Its `^7.0.3` range accepts the fixed 7.1.2 release, so a targeted lockfile update resolves GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh and GHSA-w3gc-668g-rf8f without a direct dependency or override.
- Verification: a fresh full online audit reports 26 moderate entries, no high and no critical; it still exits 1 for remaining findings. `npm.cmd run build` passed, `npm.cmd test` passed (7 suites, 68 tests), and guarded MySQL E2E passed with `E2E_DB_NAME=ecommerce_test` (5 suites, 50 tests). The production audit gate remains at high.

## 2026-12-18 Next.js catalogue increment (D-16, UI-1 to UI-5)

- Decision: include a separate read-only Next.js frontend as part of the project while preserving the NestJS API and database contracts.
- Why: provide catalogue and product-detail flows using App Router, server-side fetching and route states. A client-only app and a UI embedded in the backend are alternatives; the separate frontend keeps the API's responsibilities unchanged.
- Status: in progress. A real detail page and error retry were manually exercised; the user reported both working. The frontend build compiled and TypeScript completed; the backend build and 68 unit tests passed in the preceding check. Frontend automated acceptance coverage, pagination links, complete verification and a fresh backend integration run remain outstanding. A Next.js workspace-root warning was observed because the repository has two lockfiles.
- Local schema note: the existing `ecommerce.products` table was missing `imageUrl`; the user added the nullable column matching the existing migration. `ecommerce_test.products` already had it. The entire two-database migration was not rerun.

## 2026-12-18 Documentation presentation

- Decision: keep interview preparation in local ignored notes and focus current project documentation on requirements, implementation and verification. Historical decision entries are retained.
