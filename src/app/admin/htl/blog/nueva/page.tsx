import { BlogAdminAuthGate } from "@/components/admin/BlogAdminAuthGate";
import { BlogAdminNuevaWorkspace } from "@/components/admin/BlogAdminNuevaWorkspace";
import { BlogAdminUploadProvider } from "@/components/admin/blog-admin-upload-context";

export const dynamic = "force-dynamic";

export default function AdminHtlBlogNuevaPage() {
  return (
    <BlogAdminUploadProvider>
      <BlogAdminAuthGate loginPath="/cuenta/login?next=/admin/htl/blog/nueva">
        <div>
          <h1 className="font-display text-xl font-semibold tracking-tight text-heading sm:text-2xl">
            Nueva publicación
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-steel">
            Completa el formulario, sube la imagen y publica la noticia. La
            traducción se hace automáticamente. También puedes pedir una
            publicación a HTL BOT.
          </p>
          <div className="mt-6 sm:mt-8">
            <BlogAdminNuevaWorkspace />
          </div>
        </div>
      </BlogAdminAuthGate>
    </BlogAdminUploadProvider>
  );
}
