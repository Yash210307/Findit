
import { supabase } from "../lib/supabase";

async function testConnection() {
  const { data, error } = await supabase
    .from("items")
    .select("id")
    .limit(1);

  if (error) {
    console.error("Supabase connection failed:", error.message);
    return;
  }

  console.log("Supabase connected successfully!");
  console.log("Database response:", data);
}

testConnection();
