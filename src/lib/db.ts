/** True when PostgREST says a table isn't in the schema cache, i.e. the SQL migration hasn't been run yet. */
export const schemaMissing = (e: { code?: string; message?: string } | null | undefined) =>
  Boolean(e && (e.code === "PGRST205" || e.code === "42P01" || /schema cache|does not exist/i.test(e.message ?? "")));
