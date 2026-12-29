/** Builds a link that works under the GitHub Pages base path. */
export const link = (path = '') =>
  `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
export const chapterLink = (id: string) => link(`learn/${id}/`);
