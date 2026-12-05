"use server";

import { signOut } from "@/auth";

/** Ends the Auth.js session (existing setup in auth.ts) and returns to login. */
export async function logoutAction() {
  await signOut({ redirectTo: "/admin/login" });
}
