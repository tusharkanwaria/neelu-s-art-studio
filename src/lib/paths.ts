// The site may be served from a sub-folder (e.g. GitHub Pages: /neelu-s-art-studio/).
// Use this for plain <a href> links; React Router <Link> handles the base itself.
export const BASE = import.meta.env.BASE_URL; // always ends with "/"
export const homeHref = (hash = "") => `${BASE}${hash}`;
