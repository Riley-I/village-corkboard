/**
 * Search engines are asked not to list the site until launch.
 * Set ALLOW_INDEXING=true to let them in.
 */
export const allowIndexing = process.env.ALLOW_INDEXING === "true";
