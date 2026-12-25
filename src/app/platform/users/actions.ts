
"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";

type AccountStatus = "pending" | "active" | "restricted" | "suspended";
type AccountRole = "attendee" | "event_admin";

export async function updateAccountStatus(formData: FormData) {
  const userId = String(formData.get("user_id") || "").trim();
  const status = String(formData.get("status") || "").trim() as AccountStatus;
  const platformRole = String(formData.get("platform_role") || "").trim() as AccountRole;
  const reason = String(formData.get("reason") || "").trim();

  if (
    !/^[0-9a-f-]{36}$/i.test(userId) ||
    !["pending", "active", "restricted", "suspended"].includes(status) ||
    !["attendee", "event_admin"].includes(platformRole)
  ) {
    redirect("/platform/users?error=invalid_request");
  }

  if ((status === "restricted" || status === "suspended") && reason.length < 5) {
    redirect("/platform/users?error=reason_required");
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: role, error: roleError } = await supabase.rpc(
    "current_platform_role"
  );

  if (roleError || role !== "platform_owner") {
    redirect("/platform");
  }

  const admin = createAdminClient();

  const { data: target, error: targetError } = await admin
    .from("profiles")
    .select("id,platform_role,account_status")
    .eq("id", userId)
    .maybeSingle();

  if (targetError || !target) {
    redirect("/platform/users?error=user_not_found");
  }

  if (target.platform_role === "platform_owner") {
    redirect("/platform/users?error=owner_protected");
  }

  const previousStatus = target.account_status;

  const { error: updateError } = await admin
    .from("profiles")
    .update({
      account_status: status,
      platform_role: platformRole,
      account_status_reason: reason || null,
      reviewed_at: new Date().toISOString(),
      reviewed_by: user.id,
    })
    .eq("id", userId);

  if (updateError) {
    console.error("Account status update:", updateError);
    redirect("/platform/users?error=update_failed");
  }

  const { error: logError } = await admin
    .from("platform_account_logs")
    .insert({
      target_user_id: userId,
      actor_user_id: user.id,
      action: status === "active" ? "account_approved_or_reactivated" : status,
      previous_status: previousStatus,
      new_status: status,
      reason: reason || null,
    });

  if (logError) {
    console.error("Account activity log:", logError);
  }

  revalidatePath("/platform");
  revalidatePath("/platform/users");

  redirect("/platform/users?updated=1");
}
