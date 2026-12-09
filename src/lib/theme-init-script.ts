/**
 * Script bloqueante: aplica acento, tema e idioma antes del primer paint (evita FOUC).
 * Debe mantenerse alineado con `accent-context`, `theme-context` y `language-context`.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var r=document.documentElement;var a=localStorage.getItem("htl-accent");if(a==="neon"){r.setAttribute("data-accent","neon");}else{r.removeAttribute("data-accent");}var t=localStorage.getItem("htl-theme");if(t==="dark"){r.removeAttribute("data-theme");r.style.colorScheme="dark";}else{r.setAttribute("data-theme","light");r.style.colorScheme="light";}var l=localStorage.getItem("htl-locale");if(l!=="en"&&l!=="es"){var m=document.cookie.match(/(?:^|; )htl-locale=(es|en)(?:;|$)/);if(m)l=m[1];}if(l==="en"||l==="es")r.lang=l;}catch(e){}})();`;
