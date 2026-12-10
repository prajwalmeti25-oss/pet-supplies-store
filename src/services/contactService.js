import { getSupabaseClient, throwIfSupabaseError } from "./supabaseHelpers.js";

export async function submitContactMessage(message, userId) {
  const client = getSupabaseClient();
  const { error } = await client.from("contact_messages").insert({
    user_id: userId ?? null,
    name: message.name.trim(),
    email: message.email.trim(),
    subject: message.subject.trim(),
    message: message.message.trim(),
  });

  throwIfSupabaseError(error);
}
