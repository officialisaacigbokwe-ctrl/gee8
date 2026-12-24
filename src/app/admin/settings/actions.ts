
"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function updateProfile(formData: FormData) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const fullName = String(formData.get("full_name") || "").trim();

  if (fullName.length < 2 || fullName.length > 100) {
    redirect("/admin/settings?error=invalid_name");
  }

  const { error } = await supabase
    .from("profiles")
    .update({ full_name: fullName })
    .eq("id", user.id);

  if (error) {
    console.error("Gee8 profile update error:", error);
    redirect("/admin/settings?error=save_failed");
  }

  revalidatePath("/admin");
  revalidatePath("/admin/settings");

  redirect("/admin/settings?saved=1");
}

export async function updatePassword(formData: FormData) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const password = String(formData.get("password") || "");
  const confirmation = String(formData.get("confirm_password") || "");

  if (password.length < 8 || password !== confirmation) {
    redirect("/admin/settings?error=password_invalid");
  }

  const { error } = await supabase.auth.updateUser({
    password,
  });

  if (error) {
    console.error("Gee8 password update error:", error);
    redirect("/admin/settings?error=password_failed");
  }

  redirect("/admin/settings?password_updated=1");
}
