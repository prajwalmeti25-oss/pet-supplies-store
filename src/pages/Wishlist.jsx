import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ConfigurationNotice from "../components/ConfigurationNotice.jsx";
import ProductCard from "../components/ProductCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { isSupabaseConfigured } from "../lib/supabase.js";
import { listWishlist, removeFromWishlist } from "../services/wishlistService.js";
import categories from "../data/categories.js";

function Wishlist() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;
    if (!isSupabaseConfigured || !user) {
      setItems([]);
      setLoading(false);
      return undefined;
    }

    setItems([]);
    setError("");
    setLoading(true);
    listWishlist(user.id)
      .then((wishlistItems) => {
        if (isMounted) setItems(wishlistItems);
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
  }, [user]);

  async function handleRemove(productId) {
    setError("");
    try {
      await removeFromWishlist(productId, user.id);
      setItems((currentItems) =>
        currentItems.filter((item) => item.productId !== productId),
      );
    } catch (removeError) {
      setError(removeError.message);
    }
  }

  if (!isSupabaseConfigured) {
    return (
      <section className="container content-page">
        <p className="eyebrow">Saved for later</p>
        <h1>Wishlist</h1>
        <ConfigurationNotice>
          The wishlist requires a configured Supabase project and a signed-in
          account.
        </ConfigurationNotice>
      </section>
    );
  }

  return (
    <section className="container content-page">
      <p className="eyebrow">Saved for later</p>
      <h1>My wishlist</h1>
      {loading && <p className="page-message" role="status">Loading wishlist…</p>}
      {error && <p className="error-message" role="alert">{error}</p>}
      {!loading && !error && items.length === 0 && (
        <div className="empty-state">
          <h2>Your wishlist is empty</h2>
          <p>Save products from their detail pages to find them here.</p>
          <Link className="button-link" to="/products">Browse products</Link>
        </div>
      )}
      {!loading && !error && items.length > 0 && (
        <div className="product-grid">
          {items.map((item) => (
            <article className="wishlist-card" key={item.productId}>
              {item.product ? (
                <ProductCard
                  product={item.product}
                  categoryName={
                    categories.find(
                      (category) => category.slug === item.product.category,
                    )?.name ?? "Pet supplies"
                  }
                />
              ) : (
                <p className="unavailable-item">This saved product is no longer available.</p>
              )}
              <button
                className="remove-link wishlist-remove"
                type="button"
                onClick={() => handleRemove(item.productId)}
              >
                Remove from wishlist
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default Wishlist;
