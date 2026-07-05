import { useEffect, useState } from 'react';
import { fetchProducts } from './api/client';
import ProductSearch from './components/ProductSearch';
import ShoppingCart from './components/ShoppingCart';
import './App.css';

export default function App() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetchProducts()
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .catch(() => setProducts([]));
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <h1>Demo Order Site</h1>
        <p>A polished-looking storefront with a few state bugs waiting to be found.</p>
      </header>

      <main className="app-main">
        <ProductSearch />
        <ShoppingCart initialProducts={products} />
      </main>
    </div>
  );
}
