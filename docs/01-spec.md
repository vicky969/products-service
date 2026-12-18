# Specification: products-service

Status: **v3** (image URL change approved 2026-11-20; see `DECISIONS.md`)
Source: Scalapay "Backend/Full Stack Software Engineer" assessment brief

## 1. Purpose

A backend microservice, `products-service`, that manages the product catalogue of an e-commerce platform. Clients create, read, update the stock of, and delete products over HTTP/JSON.

## 2. Scope

**In scope:** the five operations below, validation, error handling, a `products` MySQL table, tests, README documentation with real sample requests and responses.

**Non-goals (v1):** authentication, ordering, search/filtering, soft delete, caching, price/name updates, timestamps, Swagger/OpenAPI, containerising the app itself, message-queue transport.

The project also includes a separate Next.js catalogue frontend (`web/`). The backend scope and HTTP contracts below remain unchanged. The frontend is read-only: product creation, stock changes and deletion through the UI are outside this increment.

### Frontend requirements (catalogue increment)

- **UI-1 / AC-UI-1.1:** `/products` displays product names and decimal-string prices from the paginated `GET /products` response; each product links to its detail page. An empty response is handled without an error.
- **UI-2 / AC-UI-2.1:** `/products/:id` displays the product name, price and stock returned by `GET /products/:id`. A 404 displays a product-not-found message with a link back to the catalogue.
- **UI-3 / AC-UI-3.1:** The catalogue reads the `page` query parameter, defaults missing or invalid values to page 1, and requests that page from the API. Previous and next links are displayed only when the API metadata indicates that page exists.
- **UI-4 / AC-UI-4.1:** While catalogue data is loading, a loading state is available. An unexpected catalogue or detail error shows a generic message and offers a retry.
- **UI-5 / AC-UI-5.1:** The API base URL is supplied through server-side configuration; local environment files are not committed.

Each frontend acceptance criterion requires automated coverage. Manual checks are not a substitute for that coverage.

The brief says "microservice" but also "endpoints" and "http codes", so v1 is **HTTP REST** (plan D-1).

## 3. Data model

Database `ecommerce`, table `products`. The SQL script is the only schema source; Sequelize `sync` is disabled.

| Column | Type | Constraints |
| --- | --- | --- |
| `id` | INT UNSIGNED | primary key, auto-increment, server-generated |
| `productToken` | VARCHAR(64), **binary collation** (`utf8mb4_bin`) | NOT NULL, UNIQUE. Binary collation makes uniqueness case-sensitive: `sku-1` and `SKU-1` are different tokens |
| `name` | VARCHAR(255) | NOT NULL |
| `price` | DECIMAL(10,2) | NOT NULL, >= 0 |
| `stock` | INT UNSIGNED | NOT NULL, **no default**, database range 0-4,294,967,295; API validation intentionally caps it at 2,147,483,647 (FR-6) |
| `imageUrl` | VARCHAR(2048) | NULL; an optional absolute HTTP(S) product image URL |

No `createdAt`/`updatedAt` columns in v1. The model sets `timestamps: false`.

## 4. Functional requirements

Every acceptance criterion (AC) must be covered by an automated test.

### FR-1 Create a product

`POST /products` with JSON body `{ "productToken": "SKU-1", "name": "Example", "price": "19.99", "stock": 10, "imageUrl": "https://cdn.example.com/products/sku-1.jpg" }`. The first four fields are required; `imageUrl` is optional; price is a decimal string.

- **AC-1.1** Valid body: **201** with `{ id, productToken, name, price, stock, imageUrl }`. `price` is a **string** with two decimals, for example `"29.95"`. `imageUrl` is the supplied string, or `null` when omitted.
- **AC-1.2** Existing `productToken` (exact, case-sensitive match): **409**, message `A product with productToken "<token>" already exists`; nothing created.
- **AC-1.3** `sku-1` and `SKU-1` are different tokens: both can exist.
- **AC-1.4** Invalid body (FR-6): **400** listing **all** violations.
- **AC-1.5** Unknown properties (for example `id`): **400** (`property id should not exist`).
- **AC-1.6** Missing `stock` (or any field): **400**. There is no default stock.
- **AC-1.7** An invalid `imageUrl` (not an absolute HTTP(S) URL or longer than 2,048 characters) is **400**; whitespace around a valid URL is trimmed.

### FR-2 List products (paginated)

`GET /products?page=<n>&limit=<n>`

- **AC-2.1** No query: **200**, `page=1`, `limit=10`.
- **AC-2.2** Shape: `{ "data": [product...], "meta": { "total", "page", "limit", "totalPages" } }`.
- **AC-2.3** Ordered by `id` ascending.
- **AC-2.4** `page` beyond the last page: **200**, `data: []`, correct `meta.total`.
- **AC-2.5** `page < 1`, non-integer `page`/`limit`, `limit < 1` or `limit > 100`: **400**.
- **AC-2.6** No products: `data: []`, `total: 0`, `totalPages: 0`.

### FR-3 Get a product

`GET /products/:id`

- **AC-3.1** Existing id: **200** with the product.
- **AC-3.2** Unknown id: **404**, `Product with id <id> not found`.
- **AC-3.3** Non-integer id: **400**.

### FR-4 Update stock

`PATCH /products/:id/stock` with `{ stock }`. Sets stock to the given absolute quantity. Name and price cannot change in v1.

- **AC-4.1** Existing product, valid `stock`: **200** with the updated product; other fields unchanged.
- **AC-4.2** `stock: 0` is allowed.
- **AC-4.3** Negative, non-integer or missing `stock`: **400**.
- **AC-4.4** Extra properties (for example `price`): **400**.
- **AC-4.5** Unknown id: **404**.

### FR-5 Delete a product

`DELETE /products/:id` (hard delete).

- **AC-5.1** Existing id: **204**, no body; a following `GET` returns 404.
- **AC-5.2** Unknown id: **404**.
- **AC-5.3** After deletion the same `productToken` can be used again.

### FR-6 Input validation rules

| Field | Rule |
| --- | --- |
| `productToken` | string, trimmed, not empty, max 64, only letters, digits, `-`, `_` |
| `name` | string, trimmed, not empty, max 255 |
| `price` | decimal string matching `^(0|[1-9][0-9]{0,7})(\.[0-9]{1,2})?$`; range 0 to 99,999,999.99; reject JSON numbers and exponent notation |
| `stock` | integer, >= 0, <= 2,147,483,647 (API limit; the MySQL `INT UNSIGNED` column supports up to 4,294,967,295) |
| `imageUrl` | optional string, trimmed, maximum 2,048 characters, absolute `http` or `https` URL; omitted values persist and return as `null` |
| `page` | integer >= 1 (default 1) |
| `limit` | integer 1-100 (default 10) |
| `:id` | integer |

Whitespace is trimmed before validation, so a value that is only spaces is rejected as empty. Unknown body properties are rejected, not ignored. Price is accepted and returned as a decimal string; MySQL persists it as `DECIMAL(10,2)`. Monetary values must never be converted to JavaScript `Number` in API handling or monetary calculations. Returned prices use exactly two fractional digits. Every returned product includes `imageUrl` as a string or `null`; v1 has no endpoint to change it after creation.

## 5. Non-functional requirements

- **NFR-1 Error shape.** Errors use Nest's standard body: `statusCode`, `message` (string, or string array for validation) and an `error` label. All validation failures are returned together. Unexpected errors return **500** with a generic message; details go to the server log only, and no SQL or stack trace reaches the client.
- **NFR-2 Uniqueness under concurrency.** Two simultaneous creates with the same token produce exactly one success and one 409. The database unique index enforces this.
- **NFR-3 Configuration.** DB host, port, user, password and name come from environment variables with local defaults. `.env.example` documents them.
- **NFR-4 Testability.** Unit tests need no database. HTTP integration tests run against real MySQL in Docker Compose and may connect only to the isolated `ecommerce_test` database. Test setup must fail before connecting or running schema setup if any other database is selected. The README documents the commands.
- **NFR-5 Documentation.** README with setup, endpoints, real captured requests and responses, design decisions and limitations.
- **NFR-6 Logging.** Nest's built-in logger; log notable events and unexpected errors.

## 6. Open questions resolved

| # | Question | Decision |
| --- | --- | --- |
| Q-1 | Route by `id` or `productToken`? | `id` |
| Q-2 | Stock endpoint: absolute value or delta? | absolute |
| Q-3 | Price updatable? | no |
| Q-4 | Message transport? | no, HTTP REST |
