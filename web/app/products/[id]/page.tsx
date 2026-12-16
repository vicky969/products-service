import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getProduct } from '../../../lib/products';

export default async function ProductDetail({ params }: { params: Promise<{ id: string }> }): Promise<React.ReactElement> {
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) notFound();
  const product = await getProduct(id);
  if (!product) notFound();
  return <><Link className="back-link" href="/products">← Back to all products</Link><article className="detail"><div className="detail-image">{product.imageUrl ? <img src={product.imageUrl} alt="" referrerPolicy="no-referrer" /> : <span className="image-placeholder" aria-hidden="true">✳</span>}</div><div className="detail-copy"><p className="eyebrow">THE COLLECTION / PRODUCT {product.id}</p><h1>{product.name}</h1><p className="detail-token">{product.productToken}</p><p className="detail-price">{product.price}</p><div className="detail-rule" /><p className="eyebrow">AVAILABILITY</p><p className="availability"><span aria-hidden="true">●</span> {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}</p><p className="detail-note">A closer look at the details. Stock is updated when you refresh this page.</p></div></article></>;
}
