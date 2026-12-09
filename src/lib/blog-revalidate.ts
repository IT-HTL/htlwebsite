import { revalidatePath } from "next/cache";

export function revalidateBlogPaths(id?: string) {
  revalidatePath("/blog");
  revalidatePath("/en/blog");
  if (id) {
    revalidatePath(`/blog/${id}`);
    revalidatePath(`/en/blog/${id}`);
  }
}
