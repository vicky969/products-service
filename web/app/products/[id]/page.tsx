import { notFound } from "next/navigation";

type Product = {
  id: number;
  name: string;
  price: string;
  stock: number;
};

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const apiBaseUrl = process.env.API_BASE_URL;

  if (!apiBaseUrl) {
    throw new Error("API_BASE_URL is not configured");
  }

  const response = await fetch(`${apiBaseUrl}/products/${id}`);

  if (response.status === 404) {
    notFound();
  }

  if (!response.ok) {
    throw new Error("Could not load product");
  }

  //const response = await fetch(`http://localhost:3000/products/${id}`);
  const product: Product = await response.json();

  return (
    <main>
      <h1>{product.name}</h1>
      <p>Price: ${product.price}</p>
      <p>Stock: {product.stock}</p>
    </main>
  );
}
