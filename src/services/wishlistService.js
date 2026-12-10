import { getSupabaseClient, throwIfSupabaseError } from "./supabaseHelpers.js";
import { toDisplayProduct } from "./productService.js";

export async function listWishlist(userId) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("wishlist_items")
    .select(
      "product_id, created_at, products(id, slug, name, category_slug, description, price, stock, image_url, is_active)",
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  throwIfSupabaseError(error);
  return data.map((item) => ({
    productId: item.product_id,
    product: item.products ? toDisplayProduct(item.products) : null,
  }));
}

export async function isProductWishlisted(productId, userId) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("wishlist_items")
    .select("product_id")
    .eq("user_id", userId)
    .eq("product_id", productId)
    .maybeSingle();

  throwIfSupabaseError(error);
  return Boolean(data);
}

export async function addToWishlist(productId, userId) {
  const client = getSupabaseClient();
  const { error } = await client
    .from("wishlist_items")
    .insert({ product_id: productId, user_id: userId });

  throwIfSupabaseError(error);
}

export async function removeFromWishlist(productId, userId) {
  const client = getSupabaseClient();
  const { error } = await client
    .from("wishlist_items")
    .delete()
    .eq("product_id", productId)
    .eq("user_id", userId);

  throwIfSupabaseError(error);
}
