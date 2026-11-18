/** Ids for list rows the user can reorder — stable across a render, not a key in any database. */
export const newId = () => crypto.randomUUID();
