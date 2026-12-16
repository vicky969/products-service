import Link from 'next/link';
import { getProducts } from '../../lib/products';

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ page?: string | string[] }> }): Promise<React.ReactElement> {
  const { page: value } = await searchParams;
  const page = typeof value === 'string' && /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value)) ? Number(value) : 1;
  const { data, meta } = await getProducts(page);
  return (
    <>
      <section className="intro"><div><p className="eyebrow">THE COLLECTION / 01</p><h1>Everyday finds,<br /><em>thoughtfully gathered.</em></h1></div><p className="intro-copy">A little space for the things worth noticing. Explore the collection, one product at a time.</p></section>
      <section aria-labelledby="collection-heading" className="collection">
        <div className="section-heading"><div><p className="eyebrow">BROWSE THE COLLECTION</p><h2 id="collection-heading">All products <span>({meta.total})</span></h2></div><p className="small-label">PAGE {meta.page} / {Math.max(meta.totalPages, 1)}</p></div>
        {data.length === 0 ? <div className="empty"><h3>{meta.total === 0 ? 'The collection is empty.' : 'No products on this page.'}</h3><p>{meta.total === 0 ? 'Check back soon for new additions.' : 'Try an earlier page to continue browsing.'}</p>{meta.page > 1 && <Link href="/products">Return to the first page →</Link>}</div> : (
          <ul className="product-grid">{data.map((product, index) => <li key={product.id}><Link className="product-card" href={`/products/${product.id}`}><div className="product-image">{product.imageUrl ? <img src={product.imageUrl} alt="" referrerPolicy="no-referrer" /> : <span className="image-placeholder" aria-hidden="true">✳</span>}<span className="card-number">{String((meta.page - 1) * meta.limit + index + 1).padStart(2, '0')}</span><span className="card-arrow" aria-hidden="true">↗</span></div><div className="card-info"><div><p className="product-token">{product.productToken}</p><h3>{product.name}</h3></div><span className="price">{product.price}</span></div><p className="stock">{product.stock > 0 ? 'In stock' : 'Out of stock'}</p></Link></li>)}</ul>
        )}
        {meta.totalPages > 1 && <nav className="pagination" aria-label="Product pages">{meta.page > 1 ? <Link href={`/products?page=${meta.page - 1}`}>← Previous</Link> : <span />}<span>Page {meta.page} of {meta.totalPages}</span>{meta.page < meta.totalPages ? <Link href={`/products?page=${meta.page + 1}`}>Next →</Link> : <span />}</nav>}
      </section>
    </>
  );
}
