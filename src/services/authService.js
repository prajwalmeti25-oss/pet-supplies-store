import {
  getSupabaseClient,
  throwIfSupabaseError,
} from "./supabaseHelpers.js";

export async function registerUser({ fullName, email, password }) {
  const client = getSupabaseClient();
  const { data, error } = await client.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName.trim() },
    },
  });

  throwIfSupabaseError(error);
  return data;
}

export async function signInUser({ email, password }) {
  const client = getSupabaseClient();
  const { data, error } = await client.auth.signInWithPassword({
    email,
    password,
  });

  throwIfSupabaseError(error);
  return data;
}

export async function signOutUser() {
  const client = getSupabaseClient();
  const { error } = await client.auth.signOut();
  throwIfSupabaseError(error);
}
