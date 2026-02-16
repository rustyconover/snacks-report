import { defineMiddleware } from "astro:middleware";
import { createDb } from "@/db";
import { validateSession } from "@/lib/auth";

export const onRequest = defineMiddleware(async (context, next) => {
	context.locals.user = null;

	const sessionToken = context.cookies.get("session")?.value;
	if (sessionToken) {
		const db = createDb(context.locals.runtime.env.DB);
		const user = await validateSession(sessionToken, db);
		context.locals.user = user;
	}

	return next();
});
