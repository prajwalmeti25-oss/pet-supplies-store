import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ConfigurationNotice from "../components/ConfigurationNotice.jsx";
import categories from "../data/categories.js";
import demoProducts from "../data/demoProducts.js";
import { isSupabaseConfigured } from "../lib/supabase.js";
import { getProductBySlug } from "../services/productService.js";
import {
  addToWishlist,
  isProductWishlisted,
  removeFromWishlist,
} from "../services/wishlistService.js";
import { formatCurrency } from "../utils/formatCurrency.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

function ProductDetails() {
  const { slug } = useParams();
  const { user } = useAuth();
  const { addItem, loading: cartLoading } = useCart();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [adding, setAdding] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [wishlistError, setWishlistError] = useState("");

  useEffect(() => {
    let isMounted = true;
    setQuantity(1);

    if (!isSupabaseConfigured) {
      setError("");
      setProduct(demoProducts.find((item) => item.slug === slug) ?? null);
      setLoading(false);
      return () => {
        isMounted = false;
      };
    }

    setProduct(null);
    setError("");
    setLoading(true);
    getProductBySlug(slug)
      .then((loadedProduct) => {
        if (isMounted) {
          setProduct(loadedProduct);
          setError("");
        }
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
  }, [slug]);

  useEffect(() => {
    let isMounted = true;

    if (!isSupabaseConfigured || !user || !product) {
      setIsWishlisted(false);
      setWishlistLoading(false);
      setWishlistError("");
      return undefined;
    }

    setWishlistError("");
    setWishlistLoading(true);
    isProductWishlisted(product.id, user.id)
      .then((saved) => {
        if (isMounted) setIsWishlisted(saved);
      })
      .catch((wishlistLoadError) => {
        if (isMounted) setWishlistError(wishlistLoadError.message);
      })
      .finally(() => {
        if (isMounted) setWishlistLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [product, user]);

  async function handleAddToCart() {
    setAdding(true);
    setActionMessage("");
    setError("");
    try {
      await addItem(product, quantity);
      setActionMessage("Added to your cart.");
    } catch (actionError) {
      setError(actionError.message);
    } finally {
      setAdding(false);
    }
  }

  async function handleWishlistToggle() {
    if (!user || !product) return;

    setWishlistLoading(true);
    setWishlistError("");
    try {
      if (isWishlisted) {
        await removeFromWishlist(product.id, user.id);
        setIsWishlisted(false);
      } else {
        await addToWishlist(product.id, user.id);
        setIsWishlisted(true);
      }
    } catch (wishlistActionError) {
      setWishlistError(wishlistActionError.message);
    } finally {
      setWishlistLoading(false);
    }
  }

  if (loading) {
    return <p className="container page-message" role="status">Loading product…</p>;
  }

  if (error && !product) {
    return (
      <section className="container content-page">
        <p className="error-message" role="alert">
          Could not load this product: {error}
        </p>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="container content-page">
        <p className="eyebrow">Product not found</p>
        <h1>We could not find that product.</h1>
        <Link className="text-link" to="/products">
          Return to products
        </Link>
      </section>
    );
  }

  const categoryName =
    categories.find((category) => category.slug === product.category)?.name ??
    "Pet supplies";
  const isOutOfStock = product.stock <= 0;

  return (
    <section className="container content-page">
      {!isSupabaseConfigured && (
        <ConfigurationNotice>
          Product details and stock below are sample preview data.
        </ConfigurationNotice>
      )}
      <div className="product-detail-layout">
        <div className={`product-detail-art product-${product.category}`}>
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} />
          ) : (
            <span aria-hidden="true">{product.icon}</span>
          )}
        </div>
        <div className="product-detail-copy">
          <p className="eyebrow">{categoryName}</p>
          <h1>{product.name}</h1>
          <p className="detail-price">{formatCurrency(product.price)}</p>
          <p className="detail-description">{product.description}</p>
          <p
            className={
              isOutOfStock
                ? "stock-status out-of-stock"
                : product.stock <= 5
                  ? "stock-status low-stock-status"
                  : "stock-status"
            }
          >
            {isOutOfStock
              ? "Currently out of stock"
              : product.stock <= 5
                ? `Low stock: only ${product.stock} left`
                : `${product.stock} available`}
          </p>
          {!isOutOfStock && (
            <div className="detail-actions">
              <label htmlFor="product-quantity">Quantity</label>
              <input
                id="product-quantity"
                type="number"
                min="1"
                max={product.stock}
                value={quantity}
                onChange={(event) => {
                  const nextQuantity = Number(event.target.value);
                  setQuantity(
                    Number.isInteger(nextQuantity) && nextQuantity > 0
                      ? Math.min(nextQuantity, product.stock)
                      : 1,
                  );
                }}
              />
              {isSupabaseConfigured && !user ? (
                <Link
                  className="button-link"
                  to="/login"
                  state={{ from: { pathname: `/products/${product.slug}` } }}
                >
                  Sign in to add to cart
                </Link>
              ) : (
                <button
                  className="button-link"
                  type="button"
                  onClick={handleAddToCart}
                  disabled={adding || cartLoading}
                >
                  {cartLoading
                    ? "Loading cart…"
                    : adding
                      ? "Adding…"
                      : "Add to cart"}
                </button>
              )}
            </div>
          )}
          {isSupabaseConfigured && user ? (
            <button
              className="wishlist-toggle"
              type="button"
              onClick={handleWishlistToggle}
              disabled={wishlistLoading}
            >
              {wishlistLoading
                ? "Saving…"
                : isWishlisted
                  ? "♥ Remove from wishlist"
                  : "♡ Save to wishlist"}
            </button>
          ) : isSupabaseConfigured ? (
            <Link
              className="wishlist-toggle"
              to="/login"
              state={{ from: { pathname: `/products/${product.slug}` } }}
            >
              Sign in to save to wishlist
            </Link>
          ) : (
            <p className="demo-caption">
              Wishlists are available after connecting a Supabase account.
            </p>
          )}
          {actionMessage && (
            <p className="success-message" role="status">{actionMessage}</p>
          )}
          {error && <p className="error-message" role="alert">{error}</p>}
          {wishlistError && (
            <p className="error-message" role="alert">{wishlistError}</p>
          )}
          {!isSupabaseConfigured && (
            <p className="demo-caption">
              Preview cart is temporary and is cleared when you refresh.
            </p>
          )}
          <Link className="text-link detail-back-link" to="/products">
            Back to products
          </Link>
        </div>
      </div>
    </section>
  );
}

export default ProductDetails;
