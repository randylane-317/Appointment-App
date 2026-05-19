import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";
import path from "path";
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

async function test() {
  // Try creating a user with no metadata first
  const { data, error } = await supabase.auth.admin.createUser({
    email: "test-minimal@demo.appointly.app",
    password: "Appointly2024!",
    email_confirm: true,
  });
  console.log("No metadata:", error?.message ?? `OK — ${data?.user?.id}`);

  if (data?.user) await supabase.auth.admin.deleteUser(data.user.id);

  // Try with metadata
  const { data: d2, error: e2 } = await supabase.auth.admin.createUser({
    email: "test-meta@demo.appointly.app",
    password: "Appointly2024!",
    email_confirm: true,
    user_metadata: { full_name: "Test User", role: "client" },
  });
  console.log("With metadata:", e2?.message ?? `OK — ${d2?.user?.id}`);

  if (d2?.user) await supabase.auth.admin.deleteUser(d2.user.id);

  // Check if public.users table is accessible
  const { data: users, error: ue } = await supabase.from("users").select("id").limit(1);
  console.log("public.users accessible:", ue?.message ?? `OK (${users?.length} rows)`);
}

test().catch(e => console.error(e.message));
