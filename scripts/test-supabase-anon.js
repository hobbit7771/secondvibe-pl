/* eslint-disable @typescript-eslint/no-require-imports */
const { createClient } = require("@supabase/supabase-js");

async function main() {
  const url = process.argv[2];
  const anonKey = process.argv[3];

  if (!url || !anonKey) {
    console.error("Usage: node scripts/test-supabase-anon.js <url> <anon-key>");
    process.exit(1);
  }

  const client = createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  const { data, error } = await client.from("products").select("id").limit(1);
  if (error) {
    console.error("Error:", error.message);
    process.exit(1);
  }

  console.log("Success, sample rows:", data);
}

main().catch((error) => {
  console.error("Failed:", error.message ?? error);
  process.exit(1);
});
