import type { BlogFilter, BlogPostCategory } from "@/data/blog-types";
import type { Locale } from "@/data/navigation";

export const blogFilters: Record<BlogFilter, Record<Locale, string>> = {
  all: { es: "Todos", en: "All" },
  "htl-news": { es: "HTL News", en: "HTL News" },
  "htl-report": { es: "HTL Reports", en: "HTL Reports" },
  linkedin: { es: "LinkedIn", en: "LinkedIn" },
  youtube: { es: "YouTube", en: "YouTube" },
  events: { es: "Eventos", en: "Events" },
  certifications: { es: "Certificaciones", en: "Certifications" },
};

export const blogCategoryLabels: Record<
  BlogPostCategory,
  Record<Locale, string>
> = {
  "htl-news": { es: "Noticia", en: "News" },
  "htl-report": { es: "Informe técnico", en: "Technical report" },
  linkedin: { es: "LinkedIn", en: "LinkedIn" },
  youtube: { es: "YouTube", en: "YouTube" },
  events: { es: "Evento", en: "Event" },
  certifications: { es: "Certificación", en: "Certification" },
};

export const blogCopy = {
  eyebrow: { es: "Noticias", en: "News" },
  title: { es: "Blog HTL", en: "HTL Blog" },
  subtitle: {
    es: "Actualidad, eventos, formación, vídeos y publicaciones de nuestra comunidad industrial.",
    en: "Updates, events, training, videos and posts from our industrial community.",
  },
  results: { es: "publicaciones", en: "posts" },
  empty: {
    es: "No hay publicaciones en esta categoría por ahora.",
    en: "No posts in this category yet.",
  },
  readMore: { es: "Ver más", en: "Read more" },
  certificationInterest: { es: "Me interesa", en: "I'm interested" },
  certificationCapacity: { es: "Cupo", en: "Capacity" },
  certificationCapacitySeats: {
    es: "{n} plazas",
    en: "{n} seats",
  },
  certificationCourseDate: {
    es: "Fecha del curso",
    en: "Course date",
  },
  viewOnLinkedIn: { es: "Ver en LinkedIn", en: "View on LinkedIn" },
  viewOnYouTube: { es: "Ver en YouTube", en: "View on YouTube" },
  socialSyncNotice: {
    es: "LinkedIn y YouTube se sincronizan desde los canales oficiales de HTL. Usa «Ver más» para ver el contenido completo aquí.",
    en: "LinkedIn and YouTube sync from HTL's official channels. Use «Read more» to view the full content here.",
  },
  linkedInSyncError: {
    es: "No pudimos cargar las publicaciones de LinkedIn en este momento. Puedes verlas directamente en la página de la empresa.",
    en: "We couldn't load LinkedIn posts right now. You can view them on the company page.",
  },
  linkedInViewAll: {
    es: "Ver todas en LinkedIn",
    en: "View all on LinkedIn",
  },
  youtubeViewAll: {
    es: "Ver canal en YouTube",
    en: "View YouTube channel",
  },
  backToBlog: { es: "← Volver al blog", en: "← Back to blog" },
  continueReading: {
    es: "Continuar en el sitio",
    en: "Continue on site",
  },
  gallery: { es: "Galería", en: "Gallery" },
  galleryPrev: { es: "Foto anterior", en: "Previous photo" },
  galleryNext: { es: "Foto siguiente", en: "Next photo" },
  galleryPhoto: { es: "Foto", en: "Photo" },
  video: { es: "Vídeo", en: "Video" },
  postNotFound: {
    es: "Publicación no encontrada",
    en: "Post not found",
  },
  scrollSectionLocal: { es: "HTL", en: "HTL" },
  scrollSectionReports: { es: "Informes", en: "Reports" },
  scrollSectionLinkedIn: { es: "LinkedIn", en: "LinkedIn" },
  scrollSectionYouTube: { es: "YouTube", en: "YouTube" },
  scrollHint: {
    es: "Desliza horizontalmente para ver más",
    en: "Swipe horizontally to see more",
  },
  scrollPrev: { es: "Anterior", en: "Previous" },
  scrollNext: { es: "Siguiente", en: "Next" },
  sharedPostBanner: {
    es: "Publicación compartida por HTL Electronics",
    en: "Shared by HTL Electronics",
  },
  sharedPostBannerWithSource: {
    es: "HTL Electronics compartió una publicación de {source}",
    en: "HTL Electronics shared a post from {source}",
  },
  sharedPostBadge: { es: "Compartida", en: "Shared" },
  sharedPostNote: {
    es: "El contenido principal proviene de un tercero. HTL lo compartió con su comunidad en LinkedIn.",
    en: "The main content comes from a third party. HTL shared it with its community on LinkedIn.",
  },
  sharedPostHtlComment: {
    es: "Comentario de HTL",
    en: "HTL's comment",
  },
  sharedPostOriginal: {
    es: "Publicación original",
    en: "Original post",
  },
  sharedPostViewProfile: {
    es: "Ver perfil en LinkedIn",
    en: "View profile on LinkedIn",
  },
  galleryExpand: {
    es: "Ver imagen en tamaño completo",
    en: "View full-size image",
  },
  galleryClose: { es: "Cerrar", en: "Close" },
  reportTocTitle: { es: "En este informe", en: "In this report" },
  reportHeroEyebrow: { es: "Informe técnico HTL", en: "HTL technical report" },
  reportBodyStart: { es: "Desarrollo", en: "Deep dive" },
  reportSectionLabel: { es: "Apartado", en: "Section" },
  reportCtaTitle: {
    es: "¿Listo para llevar automatización a tu planta?",
    en: "Ready to bring automation to your plant?",
  },
  reportCtaBody: {
    es: "HTL Electronics integra cobots Universal Robots, AMRs MiR y soluciones de simulación. Cuéntanos tu proceso y diseñamos la ruta técnica contigo.",
    en: "HTL Electronics integrates Universal Robots cobots, MiR AMRs and simulation solutions. Tell us about your process and we'll design the technical path with you.",
  },
  reportCtaButton: { es: "Hablar con un especialista", en: "Talk to a specialist" },
  reportTagsLabel: { es: "Temas", en: "Topics" },
} satisfies Record<string, Record<Locale, string>>;

export const BLOG_FILTER_IDS = Object.keys(blogFilters) as BlogFilter[];
