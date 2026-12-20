import z from "zod";
import { snowflakeSchema } from "../discordSchemas";
import { isoDateStringSchema } from "../dateTimeSchemas";
import {
  employeeChangeTypeSchema,
  employeeRanksSchema,
  nameICSchema,
  otherRanksSchema,
} from "../employeeSchemas";

export const employeeChangeSchema = z.object({
  issuer: z.object({
    id: z.number().nonnegative(),
    discordId: snowflakeSchema,
    robloxId: z.number(),
    nameIC: nameICSchema,
    committees: z.array(otherRanksSchema),
    system: z.boolean(),
  }),
  id: z.number().nonnegative(),
  type: employeeChangeTypeSchema,
  reason: z.string().max(500),
  note: z.string().max(250).optional(),
  newRole: employeeRanksSchema,
  issuerId: z.number().nonnegative(),
  employeeId: z.number().nonnegative(),
  updatedAt: isoDateStringSchema,
  createdAt: isoDateStringSchema,
});

const employeeAPIResponseSchemaBase = z.object({
  id: z.number().positive(),
  discordId: snowflakeSchema,
  robloxId: z.number().positive(),
  nameIC: z.string(),
  committees: z.array(otherRanksSchema),
  qualification: z.object({
    pracownik: z.boolean(),
    jadrowy: z.boolean(),
    kierownikZmiany: z.boolean(),
    szkoleniowiec: z.boolean(),
  }),
  active: z.boolean(),
  role: z.enum(["User", "Dev", "Guest"]),

  updatedAt: isoDateStringSchema,
  createdAt: isoDateStringSchema,
});

export const employeeAPIResponseSchema = employeeAPIResponseSchemaBase.extend({
  employeeChanges: z
    .array(employeeChangeSchema.pick({ newRole: true }))
    .length(1),
});

export const employeeWithChangesAPIResponseSchema =
  employeeAPIResponseSchemaBase.extend({
    employeeChanges: z.array(employeeChangeSchema).min(1),
  });

export const employeeChangePostAPIResponseSchema = z.object({
  ...employeeChangeSchema.shape,
  employee: employeeAPIResponseSchema,
});

export const loaAPIResponseSchema = z.array(
  z.object({
    id: z.number().positive(),
    startDate: isoDateStringSchema,
    endDate: isoDateStringSchema,
    reason: z.string(),
    employeeId: z.number().positive(),
    employee: z.object({
      discordId: snowflakeSchema,
    }),
    approvedBy: z
      .object({
        discordId: snowflakeSchema,
      })
      .optional()
      .nullable(),

    updatedAt: isoDateStringSchema,
    createdAt: isoDateStringSchema,
  }),
);
