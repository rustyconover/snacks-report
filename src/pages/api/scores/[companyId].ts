import { eq } from "drizzle-orm";
import type { APIRoute } from "astro";
import { createDb } from "@/db";
import { companyScores } from "@/db/schema";

export const GET: APIRoute = async (context) => {
	const companyId = context.params.companyId;
	if (!companyId) {
		return new Response(JSON.stringify({ error: "Missing companyId" }), {
			status: 400,
			headers: { "Content-Type": "application/json" },
		});
	}

	const db = createDb(context.locals.runtime.env.DB);

	const scores = await db
		.select()
		.from(companyScores)
		.where(eq(companyScores.companyId, companyId))
		.get();

	if (!scores) {
		return new Response(JSON.stringify({ scores: null }), {
			headers: { "Content-Type": "application/json" },
		});
	}

	return new Response(JSON.stringify({ scores }), {
		headers: {
			"Content-Type": "application/json",
			"Cache-Control": "public, max-age=300", // 5 min cache
		},
	});
};
