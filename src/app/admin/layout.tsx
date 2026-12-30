import { redirect } from "next/navigation";
import { getAdminPortalUrl } from "@/lib/backend-config";

export default function AdminRedirectLayout() {
  redirect(getAdminPortalUrl());
}
