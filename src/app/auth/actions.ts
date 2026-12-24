
"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function signUp(formData: FormData) {
  const supabase = await createClient();

  const fullName = String(formData.get("fullName") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");

  if (!fullName || !email || password.length < 8) {
    redirect("/signup?error=invalid");
  }

  if (
    formData.get("terms") !== "on" ||
    formData.get("privacy") !== "on"
  ) {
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
    console.error("GEE8 SIGNUP ERROR:", error);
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

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.session || !data.user) {
    console.error("GEE8 SIGN-IN ERROR:", error);
    redirect("/login?error=invalid_credentials");
  }

  console.log("GEE8 LOGIN SUCCESS:", data.user.id);

  redirect("/admin");
}

export async function signOut() {
  const supabase = await createClient();

  await supabase.auth.signOut();

  redirect("/login");
}
