import { useEffect, useState } from "react";
import ConfigurationNotice from "../components/ConfigurationNotice.jsx";
import { isSupabaseConfigured } from "../lib/supabase.js";
import { listMyOrders } from "../services/orderService.js";
import { formatCurrency } from "../utils/formatCurrency.js";
import { formatDate } from "../utils/formatDate.js";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    if (!isSupabaseConfigured) {
      setLoading(false);
      return undefined;
    }

    listMyOrders()
      .then((userOrders) => {
        if (isMounted) setOrders(userOrders);
      })
      .catch((loadError) => {
        if (isMounted) setError(loadError.message);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  if (!isSupabaseConfigured) {
    return (
      <section className="container content-page">
        <p className="eyebrow">Order history</p>
        <h1>My orders</h1>
        <ConfigurationNotice>
          Order history needs a configured Supabase project and a signed-in
          account.
        </ConfigurationNotice>
      </section>
    );
  }

  return (
    <section className="container content-page">
      <p className="eyebrow">Order history</p>
      <h1>My orders</h1>
      {loading && <p className="page-message" role="status">Loading orders…</p>}
      {error && <p className="error-message" role="alert">{error}</p>}
      {!loading && !error && orders.length === 0 && (
        <div className="empty-state">
          <h2>No orders yet</h2>
          <p>Orders you place will appear here.</p>
        </div>
      )}
      {!loading && !error && orders.length > 0 && (
        <div className="orders-list">
          {orders.map((order) => (
            <article className="order-card" key={order.id}>
              <div className="order-card-heading">
                <div>
                  <p className="eyebrow">Placed {formatDate(order.created_at)}</p>
                  <h2>Order {order.id.slice(0, 8).toUpperCase()}</h2>
                </div>
                <span className={`order-status status-${order.status}`}>
                  {order.status}
                </span>
              </div>
              <ul className="order-line-list">
                {order.order_items.map((item) => (
                  <li key={item.id}>
                    <span>{item.product_name} × {item.quantity}</span>
                    <span>
                      {formatCurrency(Number(item.unit_price) * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="order-card-footer">
                <span>
                  Delivering to {order.shipping_name}, {order.shipping_city}
                </span>
                <strong>{formatCurrency(order.total_amount)}</strong>
              </div>
            </article>
          ))}
        </div>
      )}
      <p className="summary-note">
        Order status is managed by the store database. Payment is not processed
        by this project.
      </p>
    </section>
  );
}

export default Orders;
