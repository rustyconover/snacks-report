import { eq } from "drizzle-orm";
import type { APIRoute } from "astro";
import { ulid } from "ulidx";
import { createDb } from "@/db";
import { users } from "@/db/schema";
import {
	createSession,
	exchangeCodeForTokens,
	generateHandle,
	getLinkedInUserInfo,
	hashId,
} from "@/lib/auth";

export const GET: APIRoute = async (context) => {
	const url = new URL(context.request.url);
	const code = url.searchParams.get("code");
	const state = url.searchParams.get("state");
	const storedState = context.cookies.get("oauth_state")?.value;

	// Clear the state cookie
	context.cookies.delete("oauth_state", { path: "/" });

	if (!code || !state || state !== storedState) {
		return context.redirect("/login?error=invalid_state");
	}

	const env = context.locals.runtime.env;
	const db = createDb(env.DB);

	try {
		const tokens = await exchangeCodeForTokens(code, env);
		const userInfo = await getLinkedInUserInfo(tokens.access_token);
		const authHash = await hashId(`linkedin:${userInfo.sub}`);

		// Find or create user
		let user = await db
			.select()
			.from(users)
			.where(eq(users.authHash, authHash))
			.get();

		if (!user) {
			const id = ulid();
			const handle = generateHandle();
			await db.insert(users).values({
				id,
				handle,
				authProvider: "linkedin",
				authHash,
			});
			user = await db.select().from(users).where(eq(users.id, id)).get();
		}

		if (!user) {
			return context.redirect("/login?error=user_creation_failed");
		}

		const sessionId = await createSession(user.id, db);

		context.cookies.set("session", sessionId, {
			path: "/",
			httpOnly: true,
			secure: true,
			sameSite: "lax",
			maxAge: 30 * 24 * 60 * 60, // 30 days
		});

		return context.redirect("/");
	} catch (e) {
		console.error("Auth callback error:", e);
		return context.redirect("/login?error=auth_failed");
	}
};
