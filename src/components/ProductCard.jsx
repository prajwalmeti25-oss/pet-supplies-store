import { Link } from "react-router-dom";
import { formatCurrency } from "../utils/formatCurrency.js";

function ProductCard({ product, categoryName }) {
  return (
    <article className="product-card">
      <div className={`product-illustration product-${product.category}`}>
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name} loading="lazy" />
        ) : (
          <span aria-hidden="true">{product.icon}</span>
        )}
      </div>
      <div className="product-card-body">
        <p className="product-category">{categoryName}</p>
        <h3>{product.name}</h3>
        <p className="product-description">{product.description}</p>
        {product.stock > 0 && product.stock <= 5 && (
          <p className="low-stock-label">Only {product.stock} left</p>
        )}
        <p className="product-price">{formatCurrency(product.price)}</p>
        <Link className="product-details-link" to={`/products/${product.slug}`}>
          View details
        </Link>
      </div>
    </article>
  );
}

export default ProductCard;
