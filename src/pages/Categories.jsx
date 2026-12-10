import CategoryCard from "../components/CategoryCard.jsx";
import categories from "../data/categories.js";

function Categories() {
  return (
    <section className="container content-page">
      <p className="eyebrow">Browse by pet</p>
      <h1>Who are you shopping for?</h1>
      <p className="intro">
        Choose a category to see the matching products in our catalogue
        preview.
      </p>
      <div className="category-grid category-grid-page">
        {categories.map((category) => (
          <CategoryCard key={category.slug} category={category} />
        ))}
      </div>
    </section>
  );
}

export default Categories;
