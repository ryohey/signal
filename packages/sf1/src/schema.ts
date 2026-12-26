import { z } from "zod"

// Only the fields that are used. Unknown ones are dropped, so the registry can
// add more.

const sha256 = z.string().regex(/^[0-9a-f]{64}$/)

// Put behind the address of a registry, so it must not lead anywhere else
const relativePath = z
  .string()
  .regex(/^(?!\/)[^:?#\\]+$/)
  .refine((path) => !path.split("/").includes(".."))

export const indexSchema = z.object({
  formatVersion: z.literal(1),
  fonts: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      description: z.string(),
      author: z.string(),
      license: z.string(),
      // Oldest first
      files: z
        .array(
          z.object({
            packageVersion: z.string().regex(/^[0-9A-Za-z.+-]+$/),
            acceptedAt: z.string(),
          }),
        )
        .min(1),
    }),
  ),
})

export const manifestSchema = z.object({
  formatVersion: z.literal(1),
  instruments: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      file: relativePath,
      size: z.number(),
      sha256,
      isDrum: z.boolean(),
      bank: z.number(),
      program: z.number(),
    }),
  ),
})

export const hashesSchema = z.record(
  z.string(),
  z.object({ file: relativePath.optional() }),
)

export const statsSchema = z.array(
  z.object({
    version: z.string(),
    hits: z.object({ total: z.number() }),
  }),
)

export const resolvedSchema = z.object({
  version: z.string().regex(/^[0-9A-Za-z.+-]+$/),
})
