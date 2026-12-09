import { BlogAdminAuthGate } from "@/components/admin/BlogAdminAuthGate";
import { BlogAdminEditWorkspace } from "@/components/admin/BlogAdminEditWorkspace";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ id: string }> };

export default async function AdminHtlBlogEditPage({ params }: PageProps) {
  const { id } = await params;
  return (
    <BlogAdminAuthGate loginPath={`/cuenta/login?next=/admin/htl/blog/${id}/editar`}>
      <div className="space-y-4">
        <div>
          <h1 className="font-display text-xl font-semibold tracking-tight text-heading sm:text-2xl">
            Editar publicación
          </h1>
          <p className="mt-2 text-sm text-steel">{id}</p>
        </div>
        <BlogAdminEditWorkspace postId={id} />
      </div>
    </BlogAdminAuthGate>
  );
}
