import categories from "../data/categories.js";
import {
  getSupabaseClient,
  throwIfSupabaseError,
} from "./supabaseHelpers.js";

export function toDisplayProduct(row) {
  const category = categories.find(
    (item) => item.slug === row.category_slug,
  );

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category_slug,
    price: Number(row.price),
    description: row.description,
    stock: row.stock,
    imageUrl: row.image_url,
    icon: category?.icon ?? "🐾",
  };
}

export async function listProducts() {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("products")
    .select("id, slug, name, category_slug, description, price, stock, image_url")
    .eq("is_active", true)
    .order("name", { ascending: true });

  throwIfSupabaseError(error);
  return data.map(toDisplayProduct);
}

export async function getProductBySlug(slug) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("products")
    .select("id, slug, name, category_slug, description, price, stock, image_url")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  throwIfSupabaseError(error);
  return data ? toDisplayProduct(data) : null;
}
