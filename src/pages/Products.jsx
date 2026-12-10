import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import ConfigurationNotice from "../components/ConfigurationNotice.jsx";
import ProductCard from "../components/ProductCard.jsx";
import categories from "../data/categories.js";
import demoProducts from "../data/demoProducts.js";
import { isSupabaseConfigured } from "../lib/supabase.js";
import { listProducts } from "../services/productService.js";
import { filterProducts } from "../utils/filterProducts.js";

function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchText, setSearchText] = useState("");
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

  const requestedCategory = searchParams.get("category") ?? "all";
  const requestedSort = searchParams.get("sort") ?? "name";
  const selectedCategory = categories.some(
    (category) => category.slug === requestedCategory,
  )
    ? requestedCategory
    : "all";
  const sortOptions = ["name", "price-low", "price-high"];
  const sortOrder = sortOptions.includes(requestedSort)
    ? requestedSort
    : "name";

  const visibleProducts = filterProducts(
    products,
    searchText,
    selectedCategory,
    sortOrder,
  );

  function updateFilter(name, value) {
    const updatedParams = new URLSearchParams(searchParams);

    if (!value || value === "all" || value === "name") {
      updatedParams.delete(name);
    } else {
      updatedParams.set(name, value);
    }

    setSearchParams(updatedParams);
  }

  return (
    <section className="container content-page products-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">The catalogue</p>
          <h1>Find their next favourite.</h1>
          <p className="intro">
            Browse everyday essentials by name, pet or price.
          </p>
        </div>
        <Link className="text-link" to="/categories">
          Browse categories <span aria-hidden="true">→</span>
        </Link>
      </div>

      <p className="demo-notice">
        {catalogState === "demo"
          ? "Preview catalogue: products and prices below are sample data. Configure Supabase to use the live catalogue."
          : catalogState === "ready"
            ? "Prices and stock are loaded from the project catalogue."
            : "The catalogue data source is being checked."}
      </p>
      {catalogState === "demo" && (
        <ConfigurationNotice>
          Product browsing is using clearly labelled sample data until the
          project is configured.
        </ConfigurationNotice>
      )}
      {catalogState === "error" && (
        <p className="error-message" role="alert">
          Could not load products: {catalogError}
        </p>
      )}
      {catalogState === "loading" && (
        <p className="page-message" role="status">Loading products…</p>
      )}

      <div className="catalogue-controls">
        <div className="search-control">
          <label htmlFor="product-search">Search products</label>
          <input
            id="product-search"
            type="search"
            placeholder="Try “food” or “brush”"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
          />
        </div>
        <div className="select-control">
          <label htmlFor="category-filter">Pet category</label>
          <select
            id="category-filter"
            value={selectedCategory}
            onChange={(event) => updateFilter("category", event.target.value)}
          >
            <option value="all">All pets</option>
            {categories.map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        <div className="select-control">
          <label htmlFor="price-sort">Sort by</label>
          <select
            id="price-sort"
            value={sortOrder}
            onChange={(event) => updateFilter("sort", event.target.value)}
          >
            <option value="name">Name (A to Z)</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
          </select>
        </div>
      </div>

      <p className="result-count" aria-live="polite">
        {visibleProducts.length}{" "}
        {visibleProducts.length === 1 ? "product" : "products"}
      </p>

      {catalogState === "ready" && visibleProducts.length > 0 ? (
        <div className="product-grid">
          {visibleProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              categoryName={
                categories.find((category) => category.slug === product.category)
                  ?.name ?? "Pet supplies"
              }
            />
          ))}
        </div>
      ) : catalogState === "ready" && products.length === 0 ? (
        <div className="empty-state">
          <h2>No products are available yet</h2>
          <p>Products will appear here when the catalogue is populated.</p>
        </div>
      ) : catalogState === "ready" ? (
        <div className="empty-state">
          <span aria-hidden="true">🔎</span>
          <h2>No matching products</h2>
          <p>Try a different search or choose another category.</p>
        </div>
      ) : catalogState === "demo" && visibleProducts.length > 0 ? (
        <div className="product-grid">
          {visibleProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              categoryName={
                categories.find((category) => category.slug === product.category)
                  ?.name ?? "Pet supplies"
              }
            />
          ))}
        </div>
      ) : catalogState === "demo" ? (
        <div className="empty-state">
          <span aria-hidden="true">🔎</span>
          <h2>No matching products</h2>
          <p>Try a different search or choose another category.</p>
        </div>
      ) : null}
    </section>
  );
}

export default Products;
