'use client';

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="dex-state-card" role="alert">
      <h1>Live data unavailable</h1>
      <p>Verichain could not load this Orderly testnet surface.</p>
      <button onClick={reset} className="dex-primary-button">Try again</button>
    </div>
  );
}
