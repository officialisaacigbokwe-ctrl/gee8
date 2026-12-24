
"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function signUp(formData: FormData) {
  const supabase = await createClient();

  const fullName = String(formData.get("fullName") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");

  const termsAccepted = formData.get("terms") === "on";
  const privacyAccepted = formData.get("privacy") === "on";

  if (!fullName || !email || password.length < 8) {
    redirect("/signup?error=invalid");
  }

  if (!termsAccepted || !privacyAccepted) {
    redirect("/signup?error=legal_required");
  }

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        terms_accepted: true,
        privacy_accepted: true,
        legal_version: "1.0",
      },
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
    },
  });

  if (error) {
    console.error("Gee8 signup error:", error.message);
    redirect("/signup?error=signup_failed");
  }

  redirect("/login?message=check_email");
}

export async function signIn(formData: FormData) {
  const supabase = await createClient();

  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");

  if (!email || !password) {
    redirect("/login?error=invalid_credentials");
  }

  const { error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (signInError) {
    console.error("Gee8 sign-in error:", signInError.message);
    redirect("/login?error=invalid_credentials");
  }

  // Verify that the session was actually established.
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    console.error("Gee8 session verification failed:", userError?.message);
    redirect("/login?error=session_failed");
  }

  redirect("/admin");
}

export async function signOut() {
  const supabase = await createClient();

  await supabase.auth.signOut();

  redirect("/login");
}
