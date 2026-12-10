import { getSupabaseClient, throwIfSupabaseError } from "./supabaseHelpers.js";

export async function placeOrder(deliveryDetails) {
  const client = getSupabaseClient();
  const { data, error } = await client.rpc("place_order", {
    p_shipping_name: deliveryDetails.name.trim(),
    p_shipping_phone: deliveryDetails.phone.trim(),
    p_shipping_address: deliveryDetails.address.trim(),
    p_shipping_city: deliveryDetails.city.trim(),
    p_shipping_postal_code: deliveryDetails.postalCode.trim(),
  });

  throwIfSupabaseError(error);
  return data;
}

export async function listMyOrders() {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("orders")
    .select(
      "id, status, total_amount, shipping_name, shipping_address, shipping_city, shipping_postal_code, created_at, order_items(id, product_name, unit_price, quantity)",
    )
    .order("created_at", { ascending: false });

  throwIfSupabaseError(error);
  return data;
}
