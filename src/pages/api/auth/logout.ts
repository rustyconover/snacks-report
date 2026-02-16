import type { APIRoute } from "astro";
import { createDb } from "@/db";
import { destroySession } from "@/lib/auth";

export const POST: APIRoute = async (context) => {
	const sessionToken = context.cookies.get("session")?.value;

	if (sessionToken) {
		const db = createDb(context.locals.runtime.env.DB);
		await destroySession(sessionToken, db);
	}

	context.cookies.delete("session", { path: "/" });

	return new Response(JSON.stringify({ ok: true }), {
		headers: { "Content-Type": "application/json" },
	});
};
