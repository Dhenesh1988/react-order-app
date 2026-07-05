import { useState } from 'react';
import { submitOrder } from '../api/client';

// This component intentionally contains two real-world state management
// defects. They are not typos — they're the kind of bugs that pass code
// review because the code "looks right" and the happy path works fine.
// Both are subtle enough that they won't throw errors or look "broken" —
// they're meant to be found through deliberate exploratory testing.
export default function ShoppingCart({ initialProducts = [] }) {
  const [cartItems, setCartItems] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderId, setOrderId] = useState(null);

  // BUG #1: adding a product already in the cart pushes a *new* line
  // item instead of incrementing its quantity. Correct behavior would
  // check whether the product already exists and merge quantities.
  function addToCart(product) {
    setCartItems((prev) => [...prev, { ...product, quantity: 1 }]);
  }

  function removeFromCart(index) {
    setCartItems((prev) => prev.filter((_, i) => i !== index));
  }

  const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // BUG #2: the isSubmitting guard reads a value captured in this
  // closure. Two rapid clicks can both execute this function before
  // either setIsSubmitting(true) call has taken effect, so the guard
  // doesn't actually block the second call — resulting in two order
  // submissions from what looked, to the user, like one click.
  async function handlePlaceOrder() {
    if (isSubmitting) return;
    setIsSubmitting(true);
    const result = await submitOrder(cartItems);
    setOrderId(result.orderId);
    setIsSubmitting(false);
  }

  return (
    <div className="panel" data-testid="shopping-cart">
      <h2>Products</h2>
      <div className="product-grid">
        {initialProducts.map((product) => (
          <div className="product-card" key={product.id}>
            <strong>{product.name}</strong>
            <span className="price">${product.price}</span>
            <button
              className="btn btn-primary"
              data-testid={`add-${product.id}`}
              onClick={() => addToCart(product)}
            >
              Add to cart
            </button>
          </div>
        ))}
      </div>

      <h2 style={{ marginTop: '1.75rem' }}>Cart</h2>
      <ul className="cart-items" data-testid="cart-items">
        {cartItems.map((item, index) => (
          <li key={index}>
            <span>{item.name} x{item.quantity}</span>
            <button
              className="btn btn-secondary"
              data-testid={`remove-${index}`}
              onClick={() => removeFromCart(index)}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>

      <p className="cart-total" data-testid="cart-total">Total: ${total}</p>

      <button className="btn btn-primary" data-testid="place-order" onClick={handlePlaceOrder}>
        {isSubmitting ? 'Placing order…' : 'Place order'}
      </button>

      {orderId && (
        <p className="order-confirmation" data-testid="order-confirmation">
          Order confirmed: {orderId}
        </p>
      )}
    </div>
  );
}
