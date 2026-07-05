// client.js
// Centralized API layer. Every network call the app makes goes through
// here, so tests can intercept a small, predictable surface instead of
// scattering fetch() calls across components.

export async function fetchProducts() {
  const res = await fetch('/api/products');
  if (!res.ok) throw new Error('Failed to load products');
  return res.json();
}

export async function searchProducts(query) {
  const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
  if (!res.ok) throw new Error('Search failed');
  return res.json();
}

export async function submitOrder(cartItems) {
  const res = await fetch('/api/order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items: cartItems }),
  });
  if (!res.ok) throw new Error('Order submission failed');
  return res.json();
}
