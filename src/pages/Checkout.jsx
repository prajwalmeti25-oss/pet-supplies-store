import { useState } from "react";
import { Link } from "react-router-dom";
import ConfigurationNotice from "../components/ConfigurationNotice.jsx";
import { useCart } from "../context/CartContext.jsx";
import { isSupabaseConfigured } from "../lib/supabase.js";
import { placeOrder } from "../services/orderService.js";
import { formatCurrency } from "../utils/formatCurrency.js";

const initialDeliveryDetails = {
  name: "",
  phone: "",
  address: "",
  city: "",
  postalCode: "",
};

function Checkout() {
  const { items, subtotal, refreshCart } = useCart();
  const [deliveryDetails, setDeliveryDetails] = useState(initialDeliveryDetails);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [orderId, setOrderId] = useState("");
  const [cartRefreshWarning, setCartRefreshWarning] = useState("");

  function updateField(event) {
    setDeliveryDetails({
      ...deliveryDetails,
      [event.target.name]: event.target.value,
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const createdOrderId = await placeOrder(deliveryDetails);
      setOrderId(createdOrderId);
      try {
        await refreshCart();
      } catch (refreshError) {
        setCartRefreshWarning(
          `The order was placed, but the cart could not refresh: ${refreshError.message}`,
        );
      }
    } catch (checkoutError) {
      setError(checkoutError.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (!isSupabaseConfigured) {
    return (
      <section className="container content-page">
        <p className="eyebrow">Checkout</p>
        <h1>Supabase setup is required</h1>
        <ConfigurationNotice>
          Preview mode cannot create orders. No checkout or payment will be
          simulated.
        </ConfigurationNotice>
      </section>
    );
  }

  if (orderId) {
    return (
      <section className="container content-page">
        <p className="eyebrow">Order received</p>
        <h1>Your order has been placed.</h1>
        <p className="intro">
          Order reference: <strong>{orderId}</strong>
        </p>
        <p className="demo-notice">
          This project records the order but does not collect payment.
        </p>
        {cartRefreshWarning && (
          <p className="error-message" role="alert">{cartRefreshWarning}</p>
        )}
        <Link className="button-link" to="/orders">
          View my orders
        </Link>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="container content-page">
        <h1>Your cart is empty.</h1>
        <Link className="text-link" to="/products">Browse products</Link>
      </section>
    );
  }

  return (
    <section className="container content-page">
      <p className="eyebrow">Delivery</p>
      <h1>Checkout</h1>
      <p className="intro">
        Confirm your delivery details. The order total is recalculated from
        database prices when submitted.
      </p>
      <div className="checkout-layout">
        <form className="form-panel" onSubmit={handleSubmit}>
          <label htmlFor="delivery-name">Recipient name</label>
          <input
            id="delivery-name"
            name="name"
            type="text"
            required
            minLength="2"
            maxLength="100"
            autoComplete="name"
            value={deliveryDetails.name}
            onChange={updateField}
            disabled={submitting}
          />
          <label htmlFor="delivery-phone">Phone number</label>
          <input
            id="delivery-phone"
            name="phone"
            type="tel"
            required
            minLength="7"
            maxLength="20"
            pattern="[0-9+() -]+"
            autoComplete="tel"
            value={deliveryDetails.phone}
            onChange={updateField}
            disabled={submitting}
          />
          <label htmlFor="delivery-address">Street address</label>
          <textarea
            id="delivery-address"
            name="address"
            required
            minLength="5"
            maxLength="250"
            autoComplete="street-address"
            value={deliveryDetails.address}
            onChange={updateField}
            disabled={submitting}
            rows="3"
          />
          <div className="form-row">
            <div>
              <label htmlFor="delivery-city">City</label>
              <input
                id="delivery-city"
                name="city"
                type="text"
                required
                minLength="2"
                maxLength="100"
                autoComplete="address-level2"
                value={deliveryDetails.city}
                onChange={updateField}
                disabled={submitting}
              />
            </div>
            <div>
              <label htmlFor="delivery-postal-code">Postal code</label>
              <input
                id="delivery-postal-code"
                name="postalCode"
                type="text"
                required
                minLength="3"
                maxLength="12"
                pattern="[A-Za-z0-9 -]+"
                autoComplete="postal-code"
                value={deliveryDetails.postalCode}
                onChange={updateField}
                disabled={submitting}
              />
            </div>
          </div>
          {error && <p className="error-message" role="alert">{error}</p>}
          <button className="button-link" type="submit" disabled={submitting}>
            {submitting ? "Placing order…" : "Place order"}
          </button>
        </form>
        <aside className="order-summary">
          <h2>Order summary</h2>
          {items.map(({ product, quantity }) => (
            <div className="summary-row" key={product.id}>
              <span>{product.name} × {quantity}</span>
              <strong>{formatCurrency(product.price * quantity)}</strong>
            </div>
          ))}
          <div className="summary-row summary-total">
            <span>Subtotal</span>
            <strong>{formatCurrency(subtotal)}</strong>
          </div>
          <p className="summary-note">
            This is an order record only. No payment provider is connected.
          </p>
        </aside>
      </div>
    </section>
  );
}

export default Checkout;
