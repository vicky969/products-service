import Link from "next/link";

type Product = {
  id: number;
  name: string;
  price: string;
};

type ProductListResponse = {
  data: Product[];
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  const apiBaseUrl = process.env.API_BASE_URL;

  if (!apiBaseUrl) {
    throw new Error("API_BASE_URL is not configured");
  }

  const query = await searchParams;
  // const page = typeof query.page === "string" ? query.page : "1";

  const requestedPage = typeof query.page === "string" ? query.page : "1";
  const pageNumber = Number(requestedPage);

  const page =
    /^[1-9]\d*$/.test(requestedPage) && Number.isSafeInteger(pageNumber)
      ? pageNumber
      : 1;

  const response = await fetch(`${apiBaseUrl}/products?page=${page}`);

  if (!response.ok) {
    throw new Error("Could not load products");
  }

  const result: ProductListResponse = await response.json();

  return (
    <main>
      <h1>Products</h1>
      <p>Requested page: {page}</p>
      <ul>
        {result.data.map((product) => (
          <li key={product.id}>
            <Link href={`/products/${product.id}`}>
              {product.name} - ${product.price}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
