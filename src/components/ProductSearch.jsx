import { useState } from 'react';
import { searchProducts } from '../api/client';

// BUG: there's no request sequencing or cancellation here. If a user
// types quickly, multiple searches fire, and there's no guarantee
// they resolve in the order they were sent. Whichever response
// arrives *last* wins — even if it was requested first and is now
// stale. Nothing crashes and nothing looks visually wrong — this only
// surfaces if a tester types at a normal pace and watches closely.
export default function ProductSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);

  async function handleChange(event) {
    const value = event.target.value;
    setQuery(value);
    const data = await searchProducts(value);
    setResults(Array.isArray(data) ? data : []);
  }

  return (
    <div className="panel" data-testid="product-search">
      <h2>Search products</h2>
      <input
        className="search-input"
        id="product-search-input"
        data-testid="search-input"
        value={query}
        onChange={handleChange}
        placeholder="Try typing “mouse” or “keyboard”…"
      />
      <ul className="results-list" data-testid="results-list">
        {results.map((r) => (
          <li key={r.id}>{r.name}</li>
        ))}
      </ul>
    </div>
  );
}
