import * as z from "zod";

const blankToUndefined = (v: unknown) =>
  v === "" || v === null ? undefined : v;

/** Empty form fields mean "not given". */
export const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess(blankToUndefined, schema.optional());

/** Empty form fields fail with the schema's own message (instead of coercing to 0). */
export const required = <T extends z.ZodType>(schema: T) =>
  z.preprocess(blankToUndefined, schema);
