import { redirect } from "next/navigation";

/** Legacy: el blog staff vive en /admin/htl/blog. */
export default function BlogAdminLegacyLayout() {
  redirect("/admin/htl/blog");
}
