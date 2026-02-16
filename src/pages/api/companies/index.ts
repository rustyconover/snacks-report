import { like } from "drizzle-orm";
import type { APIRoute } from "astro";
import { ulid } from "ulidx";
import { createDb } from "@/db";
import { companies } from "@/db/schema";
import { createCompanySchema, searchCompaniesSchema } from "@/lib/validation";

export const GET: APIRoute = async (context) => {
	const db = createDb(context.locals.runtime.env.DB);
	const url = new URL(context.request.url);

	const parsed = searchCompaniesSchema.safeParse(
		Object.fromEntries(url.searchParams),
	);
	if (!parsed.success) {
		return new Response(JSON.stringify({ error: parsed.error.issues }), {
			status: 400,
			headers: { "Content-Type": "application/json" },
		});
	}

	const { q, page, limit } = parsed.data;
	const offset = (page - 1) * limit;

	const results = await db
		.select()
		.from(companies)
		.where(q ? like(companies.name, `%${q}%`) : undefined)
		.limit(limit)
		.offset(offset)
		.all();

	return new Response(JSON.stringify({ companies: results, page, limit }), {
		headers: { "Content-Type": "application/json" },
	});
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
	const parsed = createCompanySchema.safeParse(body);
	if (!parsed.success) {
		return new Response(JSON.stringify({ error: parsed.error.issues }), {
			status: 400,
			headers: { "Content-Type": "application/json" },
		});
	}

	const db = createDb(context.locals.runtime.env.DB);
	const id = ulid();

	await db.insert(companies).values({
		id,
		...parsed.data,
	});

	const company = await db
		.select()
		.from(companies)
		.where(like(companies.id, id))
		.get();

	return new Response(JSON.stringify({ company }), {
		status: 201,
		headers: { "Content-Type": "application/json" },
	});
};
