import 'server-only';

export interface Product {
  id: number;
  productToken: string;
  name: string;
  price: string;
  stock: number;
  imageUrl: string | null;
}

export interface ProductPage {
  data: Product[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

async function fetchApi(path: string): Promise<Response> {
  const base = process.env.API_BASE_URL;
  if (!base) throw new Error('API_BASE_URL is not configured');
  return fetch(new URL(path, base), { cache: 'no-store' });
}

export async function getProducts(page: number): Promise<ProductPage> {
  const response = await fetchApi(`/products?page=${page}&limit=10`);
  if (!response.ok) throw new Error('Product catalogue is unavailable');
  return response.json() as Promise<ProductPage>;
}

export async function getProduct(id: string): Promise<Product | null> {
  const response = await fetchApi(`/products/${encodeURIComponent(id)}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error('Product details are unavailable');
  return response.json() as Promise<Product>;
}
