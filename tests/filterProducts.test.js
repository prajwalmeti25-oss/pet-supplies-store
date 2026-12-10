import test from "node:test";
import assert from "node:assert/strict";
import demoProducts from "../src/data/demoProducts.js";
import { filterProducts } from "../src/utils/filterProducts.js";

test("search is case-insensitive and includes product descriptions", () => {
  const result = filterProducts(demoProducts, "  BRUSH ", "all", "name");

  assert.deepEqual(
    result.map((product) => product.slug),
    ["gentle-grooming-brush"],
  );
});

test("category and search filters are applied together", () => {
  const result = filterProducts(demoProducts, "food", "dog", "name");

  assert.deepEqual(
    result.map((product) => product.slug),
    ["everyday-chicken-kibble"],
  );
});

test("price sorting returns low-to-high and high-to-low order", () => {
  const ascending = filterProducts(demoProducts, "", "fish", "price-low");
  const descending = filterProducts(demoProducts, "", "fish", "price-high");

  assert.deepEqual(
    ascending.map((product) => product.price),
    [129, 159],
  );
  assert.deepEqual(
    descending.map((product) => product.price),
    [159, 129],
  );
});

test("default sorting is alphabetical", () => {
  const result = filterProducts(demoProducts, "", "fish", "name");

  assert.deepEqual(
    result.map((product) => product.slug),
    ["aquarium-care-net", "tropical-fish-flakes"],
  );
});

test("a search with no match returns an empty list", () => {
  assert.deepEqual(
    filterProducts(demoProducts, "no such item", "all", "featured"),
    [],
  );
});
