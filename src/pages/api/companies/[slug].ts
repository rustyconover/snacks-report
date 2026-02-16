import { desc, eq } from "drizzle-orm";
import type { APIRoute } from "astro";
import { createDb } from "@/db";
import { companies, companyScores, reports } from "@/db/schema";

export const GET: APIRoute = async (context) => {
	const slug = context.params.slug;
	if (!slug) {
		return new Response(JSON.stringify({ error: "Missing slug" }), {
			status: 400,
			headers: { "Content-Type": "application/json" },
		});
	}

	const db = createDb(context.locals.runtime.env.DB);

	const company = await db
		.select()
		.from(companies)
		.where(eq(companies.slug, slug))
		.get();

	if (!company) {
		return new Response(JSON.stringify({ error: "Company not found" }), {
			status: 404,
			headers: { "Content-Type": "application/json" },
		});
	}

	const [scores, recentReports] = await Promise.all([
		db
			.select()
			.from(companyScores)
			.where(eq(companyScores.companyId, company.id))
			.get(),
		db
			.select()
			.from(reports)
			.where(eq(reports.companyId, company.id))
			.orderBy(desc(reports.createdAt))
			.limit(10)
			.all(),
	]);

	return new Response(
		JSON.stringify({
			company,
			scores: scores ?? null,
			recentReports,
		}),
		{ headers: { "Content-Type": "application/json" } },
	);
};
