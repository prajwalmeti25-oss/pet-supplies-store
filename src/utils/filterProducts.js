export function filterProducts(
  products,
  searchText,
  selectedCategory,
  sortOrder,
) {
  const searchTerm = searchText.trim().toLowerCase();
  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      selectedCategory === "all" || product.category === selectedCategory;
    const searchableText = `${product.name} ${product.description}`.toLowerCase();
    const matchesSearch = searchableText.includes(searchTerm);

    return matchesCategory && matchesSearch;
  });

  if (sortOrder === "price-low") {
    return filteredProducts.sort(
      (firstProduct, secondProduct) => firstProduct.price - secondProduct.price,
    );
  }

  if (sortOrder === "price-high") {
    return filteredProducts.sort(
      (firstProduct, secondProduct) => secondProduct.price - firstProduct.price,
    );
  }

  return filteredProducts.sort((firstProduct, secondProduct) =>
    firstProduct.name.localeCompare(secondProduct.name),
  );
}
