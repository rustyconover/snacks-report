import type { APIRoute } from "astro";
import { getLinkedInAuthUrl } from "@/lib/auth";

export const GET: APIRoute = async (context) => {
	const state = crypto.randomUUID();

	context.cookies.set("oauth_state", state, {
		path: "/",
		httpOnly: true,
		secure: true,
		sameSite: "lax",
		maxAge: 600, // 10 minutes
	});

	const env = context.locals.runtime.env;
	const url = getLinkedInAuthUrl(state, env);

	return context.redirect(url);
};
