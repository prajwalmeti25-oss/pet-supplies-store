import { getSupabaseClient, throwIfSupabaseError } from "./supabaseHelpers.js";
import { toDisplayProduct } from "./productService.js";

export async function listCartItems() {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("cart_items")
    .select(
      "product_id, quantity, products(id, slug, name, category_slug, description, price, stock, image_url, is_active)",
    )
    .order("created_at", { ascending: true });

  throwIfSupabaseError(error);
  return data.map((item) => ({
    product: item.products
      ? toDisplayProduct(item.products)
      : {
          id: item.product_id,
          slug: "",
          name: "Unavailable product",
          category: "",
          price: 0,
          description: "This product is no longer available.",
          stock: 0,
          icon: "⚠️",
          unavailable: true,
        },
    quantity: item.quantity,
  }));
}

export async function addCartItem(productId, quantity) {
  const client = getSupabaseClient();
  const { error } = await client.rpc("add_to_cart", {
    p_product_id: productId,
    p_quantity: quantity,
  });

  throwIfSupabaseError(error);
}

export async function setCartItemQuantity(productId, quantity) {
  const client = getSupabaseClient();
  const { error } = await client.rpc("set_cart_item_quantity", {
    p_product_id: productId,
    p_quantity: quantity,
  });

  throwIfSupabaseError(error);
}
