"use client";

export default function ProductsError({ retry }: { retry: () => void }) {
  return (
    <main>
      <h1>Could not load products</h1>
      <p>Please try again.</p>
      <button onClick={() => retry()}>Try again</button>
    </main>
  );
}
