import { desc, eq } from "drizzle-orm";
import type { APIRoute } from "astro";
import { ulid } from "ulidx";
import { createDb } from "@/db";
import { companies, reportPhotos, reports } from "@/db/schema";
import { recalculateCompanyScores } from "@/lib/scores";
import { createReportSchema, listReportsSchema } from "@/lib/validation";

export const GET: APIRoute = async (context) => {
	try {
		const db = createDb(context.locals.runtime.env.DB);
		const url = new URL(context.request.url);

		const parsed = listReportsSchema.safeParse(
			Object.fromEntries(url.searchParams),
		);
		if (!parsed.success) {
			return new Response(JSON.stringify({ error: parsed.error.issues }), {
				status: 400,
				headers: { "Content-Type": "application/json" },
			});
		}

		const { companyId, page, limit } = parsed.data;
		const offset = (page - 1) * limit;

		const results = await db
			.select({
				report: reports,
				companyName: companies.name,
				companySlug: companies.slug,
			})
			.from(reports)
			.innerJoin(companies, eq(reports.companyId, companies.id))
			.where(companyId ? eq(reports.companyId, companyId) : undefined)
			.orderBy(desc(reports.createdAt))
			.limit(limit)
			.offset(offset)
			.all();

		// Fetch photos for each report
		const photos =
			results.length > 0
				? await db.select().from(reportPhotos).all()
				: [];

		const reportsWithCompany = results.map((r) => ({
			...r.report,
			companyName: r.companyName,
			companySlug: r.companySlug,
			photos: photos.filter((p) => p.reportId === r.report.id),
		}));

		return new Response(
			JSON.stringify({ reports: reportsWithCompany, page, limit }),
			{ headers: { "Content-Type": "application/json" } },
		);
	} catch (e) {
		console.error("GET /api/reports error:", e);
		return new Response(JSON.stringify({ error: "Internal server error" }), {
			status: 500,
			headers: { "Content-Type": "application/json" },
		});
	}
};

export const POST: APIRoute = async (context) => {
	const user = context.locals.user;
	if (!user) {
		return new Response(JSON.stringify({ error: "Unauthorized" }), {
			status: 401,
			headers: { "Content-Type": "application/json" },
		});
	}

	const body = await context.request.json();
	const parsed = createReportSchema.safeParse(body);
	if (!parsed.success) {
		return new Response(JSON.stringify({ error: parsed.error.issues }), {
			status: 400,
			headers: { "Content-Type": "application/json" },
		});
	}

	const db = createDb(context.locals.runtime.env.DB);
	const id = ulid();

	await db.insert(reports).values({
		id,
		userId: user.id,
		...parsed.data,
	});

	// Recalculate company scores in background
	context.locals.runtime.ctx.waitUntil(
		recalculateCompanyScores(parsed.data.companyId, db),
	);

	const report = await db
		.select()
		.from(reports)
		.where(eq(reports.id, id))
		.get();

	return new Response(JSON.stringify({ report }), {
		status: 201,
		headers: { "Content-Type": "application/json" },
	});
};
