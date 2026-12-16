'use client';

export default function ProductsError({ reset }: { error: Error & { digest?: string }; reset: () => void }): React.ReactElement {
  return <div className="state" role="alert"><p className="eyebrow">SOMETHING WENT WRONG</p><h1>We couldn’t load<br />the collection.</h1><p>Please try again in a moment.</p><button className="button" onClick={reset}>Try again →</button></div>;
}
