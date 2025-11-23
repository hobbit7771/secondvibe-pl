import { createServerClientInstance } from "@/lib/supabase/server";
import { createServiceRoleClient } from "@/lib/supabase/service-role";

interface AdminContext {
  userId: string;
  serviceClient: ReturnType<typeof createServiceRoleClient>;
}

export async function requireAdminServiceClient(): Promise<AdminContext> {
  const authClient = createServerClientInstance();
  const {
    data: { user },
    error,
  } = await authClient.auth.getUser();

  if (error) {
    throw new Error(error.message);
  }

  if (!user) {
    throw new Error("UNAUTHORIZED");
  }

  const serviceClient = createServiceRoleClient();
  const { data: profile, error: profileError } = await serviceClient.from("users").select("role").eq("id", user.id).maybeSingle();

  if (profileError) {
    throw new Error(profileError.message);
  }

  if (profile?.role !== "admin") {
    throw new Error("FORBIDDEN");
  }

  return { userId: user.id, serviceClient };
}
