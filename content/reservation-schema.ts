import { z } from "zod";
import { unitSlugs } from "@/content/units";

export const reservationSchema = z.object({
  units: z.array(z.enum(unitSlugs)).min(1).refine((slugs) => new Set(slugs).size === slugs.length),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email(),
  phone: z.string().trim().max(40),
  message: z.string().trim().max(2000),
  // Honeypot: real users never fill this hidden field.
  company: z.string().max(0),
});
