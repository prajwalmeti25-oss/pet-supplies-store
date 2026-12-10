import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import CategoryCard from "../components/CategoryCard.jsx";
import ConfigurationNotice from "../components/ConfigurationNotice.jsx";
import ProductCard from "../components/ProductCard.jsx";
import categories from "../data/categories.js";
import demoProducts from "../data/demoProducts.js";
import { isSupabaseConfigured } from "../lib/supabase.js";
import { listProducts } from "../services/productService.js";

function Home() {
  const [products, setProducts] = useState(
    isSupabaseConfigured ? [] : demoProducts,
  );
  const [catalogState, setCatalogState] = useState(
    isSupabaseConfigured ? "loading" : "demo",
  );
  const [catalogError, setCatalogError] = useState("");

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;

    let isMounted = true;
    listProducts()
      .then((catalogProducts) => {
        if (isMounted) {
          setProducts(catalogProducts);
          setCatalogState("ready");
        }
      })
      .catch((error) => {
        if (isMounted) {
          setCatalogError(error.message);
          setCatalogState("error");
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const featuredProducts = products.slice(0, 4);

  return (
    <>
      <section className="home-hero">
        <div className="container hero-layout">
          <div className="hero-copy">
            <p className="eyebrow">A little more care, every day</p>
            <h1>Good days start with happy, healthy pets.</h1>
            <p className="intro">
              Find simple, useful essentials for dogs, cats, birds and fish.
              Browse the live catalogue and find their next favourite.
            </p>
            <div className="hero-actions">
              <Link className="button-link" to="/products">
                Browse products
              </Link>
              <Link className="text-link" to="/categories">
                Shop by pet
              </Link>
            </div>
            <p className="demo-notice">
              {catalogState === "demo"
                ? "Preview only: these products are sample data, not live inventory."
                : catalogState === "ready"
                  ? "Product prices and stock are managed in the live catalogue."
                  : "The product catalogue is being loaded."}
            </p>
          </div>
          <div className="hero-art" aria-hidden="true">
            <span className="hero-sun" />
            <span className="hero-pet">🐕</span>
            <span className="hero-leaf hero-leaf-one">✦</span>
            <span className="hero-leaf hero-leaf-two">✦</span>
            <span className="hero-art-caption">made for every kind of pet</span>
          </div>
        </div>
      </section>

      <section className="container section-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Find their favourites</p>
            <h2>Shop by pet</h2>
          </div>
          <Link className="text-link" to="/categories">
            All categories <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="category-grid">
          {categories.map((category) => (
            <CategoryCard key={category.slug} category={category} />
          ))}
        </div>
      </section>

      <section className="featured-section">
        <div className="container section-block">
          <div className="section-heading">
            <div>
              <p className="eyebrow">A few things to get started</p>
              <h2>Featured picks</h2>
            </div>
            <Link className="text-link" to="/products">
              See all products <span aria-hidden="true">→</span>
            </Link>
          </div>
          {catalogState === "demo" && (
            <ConfigurationNotice>
              Featured products shown here are sample preview data.
            </ConfigurationNotice>
          )}
          {catalogState === "loading" && (
            <p className="page-message" role="status">Loading featured products…</p>
          )}
          {catalogState === "error" && (
            <p className="error-message" role="alert">
              Could not load featured products: {catalogError}
            </p>
          )}
          {(catalogState === "ready" || catalogState === "demo") &&
            (featuredProducts.length > 0 ? (
              <div className="product-grid">
                {featuredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    categoryName={
                      categories.find(
                        (category) => category.slug === product.category,
                      )?.name ?? "Pet supplies"
                    }
                  />
                ))}
              </div>
            ) : (
              <p className="page-message">No products have been added yet.</p>
            ))}
        </div>
      </section>
    </>
  );
}

export default Home;
