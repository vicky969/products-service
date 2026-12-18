import Link from "next/link";

export default function ProductNotFound() {
  return (
    <main>
      <h1>Product not found</h1>
      <p>We couldn’t find a product with that ID.</p>
      <Link href="/products">Back to products</Link>
    </main>
  );
}
