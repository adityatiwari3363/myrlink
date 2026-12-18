import { z } from "zod";
import {
  countWords,
  MAX_CONTACT_WORDS,
} from "./contactLimits";
const headerSafe = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .refine((value) => !/[\r\n\x00-\x1f\x7f]/.test(value), "Use a single line");
export const contactSchema = z.strictObject({
  name: headerSafe,
  email: z
    .string()
    .trim()
    .max(254)
    .email()
    .refine((value) => !/[\r\n]/.test(value)),
  phone: z
    .string()
    .trim()
    .max(30)
    .regex(/^[+0-9 ()-]*$/),
  product: z.enum([
    "ip-pbx",
    "ip-cctv",
    "custom-software",
    "invoicing-system",
    "general",
  ]),
  message: z
    .string()
    .trim()
    .min(10)
    .max(4000)
    .refine((value) => countWords(value) <= MAX_CONTACT_WORDS)
    .refine((value) => !value.includes("\0")),
  website: z.string().max(200),
  turnstileToken: z.string().min(1).max(2048),
  consent: z.literal(true),
});
export type ContactInput = z.infer<typeof contactSchema>;
