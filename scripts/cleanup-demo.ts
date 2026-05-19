import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

async function cleanup() {
  const { data } = await supabase.auth.admin.listUsers({ perPage: 200 });
  const demo = (data?.users ?? []).filter((u) => u.email?.endsWith("@demo.appointly.app"));
  console.log(`Deleting ${demo.length} demo users…`);
  for (const u of demo) {
    await supabase.auth.admin.deleteUser(u.id);
    console.log(`  deleted ${u.email}`);
  }
  console.log("Done.");
}

cleanup().catch((e) => { console.error(e.message); process.exit(1); });
