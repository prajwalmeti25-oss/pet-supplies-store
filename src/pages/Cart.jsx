import { useState } from "react";
import { Link } from "react-router-dom";
import ConfigurationNotice from "../components/ConfigurationNotice.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { isSupabaseConfigured } from "../lib/supabase.js";
import { formatCurrency } from "../utils/formatCurrency.js";

function Cart() {
  const { user } = useAuth();
  const { items, subtotal, loading, error, changeQuantity } = useCart();
  const [actionError, setActionError] = useState("");
  const hasUnavailableItems = items.some((item) => item.product.unavailable);

  async function updateQuantity(productId, quantity) {
    setActionError("");
    try {
      await changeQuantity(productId, quantity);
    } catch (updateError) {
      setActionError(updateError.message);
    }
  }

  if (loading) {
    return <p className="container page-message" role="status">Loading cart…</p>;
  }

  return (
    <section className="container content-page">
      <p className="eyebrow">Your selection</p>
      <h1>Your cart</h1>
      {!isSupabaseConfigured && (
        <ConfigurationNotice>
          This preview cart is kept in memory only. Configure Supabase and sign
          in to save a cart or place an order.
        </ConfigurationNotice>
      )}
      {isSupabaseConfigured && !user && (
        <div className="configuration-notice" role="status">
          <strong>Sign in to use your saved cart</strong>
          <p>
            Cart items are private to your account.{" "}
            <Link to="/login">Sign in</Link> or{" "}
            <Link to="/register">create an account</Link>.
          </p>
        </div>
      )}
      {(error || actionError) && (
        <p className="error-message" role="alert">{actionError || error}</p>
      )}

      {items.length === 0 ? (
        <div className="empty-state">
          <span aria-hidden="true">🧺</span>
          <h2>Your cart is empty</h2>
          <p>Browse the catalogue and add something your pet will enjoy.</p>
          <Link className="button-link" to="/products">
            Browse products
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {items.map(({ product, quantity }) => (
              <article className="cart-item" key={product.id}>
                <div className={`cart-item-icon product-${product.category}`}>
                  <span aria-hidden="true">{product.icon}</span>
                </div>
                <div className="cart-item-info">
                  {product.unavailable ? (
                    <strong>{product.name}</strong>
                  ) : (
                    <Link to={`/products/${product.slug}`}>{product.name}</Link>
                  )}
                  <p>{formatCurrency(product.price)} each</p>
                  <div className="quantity-control">
                    <button
                      type="button"
                      aria-label={`Decrease ${product.name} quantity`}
                      onClick={() =>
                        updateQuantity(product.id, Math.max(0, quantity - 1))
                      }
                    >
                      −
                    </button>
                    <span aria-live="polite">{quantity}</span>
                    <button
                      type="button"
                      aria-label={`Increase ${product.name} quantity`}
                      disabled={quantity >= product.stock}
                      onClick={() => updateQuantity(product.id, quantity + 1)}
                    >
                      +
                    </button>
                    <button
                      className="remove-link"
                      type="button"
                      onClick={() => updateQuantity(product.id, 0)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <strong className="cart-line-total">
                  {formatCurrency(product.price * quantity)}
                </strong>
              </article>
            ))}
          </div>

          <aside className="order-summary">
            <h2>Order summary</h2>
            <div className="summary-row">
              <span>Subtotal</span>
              <strong>{formatCurrency(subtotal)}</strong>
            </div>
            <p className="summary-note">
              Delivery charges, if any, are not included. Payment is not
              collected by this project.
            </p>
            {hasUnavailableItems && (
              <p className="error-message">
                Remove unavailable items before continuing.
              </p>
            )}
            {isSupabaseConfigured && user && !hasUnavailableItems ? (
              <Link className="button-link" to="/checkout">
                Continue to checkout
              </Link>
            ) : (
              <p className="summary-note">
                Checkout is available after Supabase is configured and you sign
                in.
              </p>
            )}
          </aside>
        </div>
      )}
    </section>
  );
}

export default Cart;
