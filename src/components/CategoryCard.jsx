import { Link } from "react-router-dom";

function CategoryCard({ category }) {
  return (
    <Link
      className={`category-card category-${category.slug}`}
      to={`/products?category=${category.slug}`}
    >
      <span className="category-icon" aria-hidden="true">
        {category.icon}
      </span>
      <span className="category-card-copy">
        <strong>{category.name}</strong>
        <span>{category.description}</span>
      </span>
      <span className="category-arrow" aria-hidden="true">
        →
      </span>
    </Link>
  );
}

export default CategoryCard;
