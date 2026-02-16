import { eq } from "drizzle-orm";
import type { APIRoute } from "astro";
import { createDb } from "@/db";
import { companies, reactions, reportPhotos, reports } from "@/db/schema";

export const GET: APIRoute = async (context) => {
	const id = context.params.id;
	if (!id) {
		return new Response(JSON.stringify({ error: "Missing report ID" }), {
			status: 400,
			headers: { "Content-Type": "application/json" },
		});
	}

	const db = createDb(context.locals.runtime.env.DB);

	const result = await db
		.select({
			report: reports,
			companyName: companies.name,
			companySlug: companies.slug,
		})
		.from(reports)
		.innerJoin(companies, eq(reports.companyId, companies.id))
		.where(eq(reports.id, id))
		.get();

	if (!result) {
		return new Response(JSON.stringify({ error: "Report not found" }), {
			status: 404,
			headers: { "Content-Type": "application/json" },
		});
	}

	const [photos, reportReactions] = await Promise.all([
		db
			.select()
			.from(reportPhotos)
			.where(eq(reportPhotos.reportId, id))
			.all(),
		db
			.select()
			.from(reactions)
			.where(eq(reactions.reportId, id))
			.all(),
	]);

	return new Response(
		JSON.stringify({
			report: {
				...result.report,
				companyName: result.companyName,
				companySlug: result.companySlug,
				photos,
				reactions: reportReactions,
			},
		}),
		{ headers: { "Content-Type": "application/json" } },
	);
};
