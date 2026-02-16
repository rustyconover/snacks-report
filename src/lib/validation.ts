import { z } from "zod/v4";

const score = z.int().min(1).max(5);

export const createReportSchema = z.object({
	companyId: z.string().min(1),
	officeId: z.string().optional(),
	overallScore: score,
	varietyScore: score,
	qualityScore: score,
	stockingScore: score,
	dietaryScore: score,
	beverageScore: score,
	ambienceScore: score,
	valueScore: score,
	trend: z.enum(["improving", "stable", "declining"]).optional(),
	vibeText: z.string().max(2000).optional(),
});
export type CreateReportInput = z.infer<typeof createReportSchema>;

export const createCompanySchema = z.object({
	name: z.string().min(1).max(200),
	slug: z
		.string()
		.min(1)
		.max(100)
		.regex(/^[a-z0-9-]+$/),
	domain: z.string().optional(),
	industry: z.string().optional(),
	sizeBand: z
		.enum(["startup", "small", "medium", "large", "enterprise"])
		.optional(),
});
export type CreateCompanyInput = z.infer<typeof createCompanySchema>;

export const listReportsSchema = z.object({
	companyId: z.string().optional(),
	officeId: z.string().optional(),
	page: z.coerce.number().int().min(1).default(1),
	limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const searchCompaniesSchema = z.object({
	q: z.string().optional(),
	page: z.coerce.number().int().min(1).default(1),
	limit: z.coerce.number().int().min(1).max(50).default(20),
});
