import type { APIRoute } from "astro";

export const GET: APIRoute = async (context) => {
	const user = context.locals.user;

	if (!user) {
		return new Response(JSON.stringify({ user: null }), {
			status: 401,
			headers: { "Content-Type": "application/json" },
		});
	}

	return new Response(JSON.stringify({ user }), {
		headers: { "Content-Type": "application/json" },
	});
};
