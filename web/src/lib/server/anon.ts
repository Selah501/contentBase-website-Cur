import { cookies } from "next/headers";

export async function getAnonId() {
  const store = await cookies();
  const id = store.get("ga_anon_id")?.value;
  return id ?? "missing";
}

