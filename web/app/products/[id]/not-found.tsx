import Link from 'next/link';

export default function ProductNotFound(): React.ReactElement {
  return <div className="state"><p className="eyebrow">PRODUCT NOT FOUND / 404</p><h1>This one isn’t<br />in the collection.</h1><p>The product may have been removed, or the link may be incorrect.</p><Link className="button" href="/products">Browse all products →</Link></div>;
}
