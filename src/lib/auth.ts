import { eq } from "drizzle-orm";
import { ulid } from "ulidx";
import type { Database } from "@/db";
import { sessions, users } from "@/db/schema";

const ADJECTIVES = [
	"Snack",
	"Crispy",
	"Crunchy",
	"Savory",
	"Sweet",
	"Salty",
	"Spicy",
	"Zesty",
	"Tangy",
	"Tasty",
];
const NOUNS = [
	"Scout",
	"Critic",
	"Finder",
	"Hunter",
	"Ranger",
	"Expert",
	"Seeker",
	"Guru",
	"Maven",
	"Judge",
];

export function generateHandle(): string {
	const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
	const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
	const suffix = Math.random().toString(36).slice(2, 6);
	return `${adj}${noun}_${suffix}`;
}

export function getLinkedInAuthUrl(state: string, env: { LINKEDIN_CLIENT_ID: string; LINKEDIN_REDIRECT_URI: string }): string {
	const params = new URLSearchParams({
		response_type: "code",
		client_id: env.LINKEDIN_CLIENT_ID,
		redirect_uri: env.LINKEDIN_REDIRECT_URI,
		state,
		scope: "openid profile email",
	});
	return `https://www.linkedin.com/oauth/v2/authorization?${params}`;
}

export async function exchangeCodeForTokens(
	code: string,
	env: {
		LINKEDIN_CLIENT_ID: string;
		LINKEDIN_CLIENT_SECRET: string;
		LINKEDIN_REDIRECT_URI: string;
	},
): Promise<{ access_token: string; id_token?: string }> {
	const res = await fetch("https://www.linkedin.com/oauth/v2/accessToken", {
		method: "POST",
		headers: { "Content-Type": "application/x-www-form-urlencoded" },
		body: new URLSearchParams({
			grant_type: "authorization_code",
			code,
			client_id: env.LINKEDIN_CLIENT_ID,
			client_secret: env.LINKEDIN_CLIENT_SECRET,
			redirect_uri: env.LINKEDIN_REDIRECT_URI,
		}),
	});

	if (!res.ok) {
		const text = await res.text();
		throw new Error(`LinkedIn token exchange failed: ${text}`);
	}

	return res.json() as Promise<{ access_token: string; id_token?: string }>;
}

export async function getLinkedInUserInfo(
	accessToken: string,
): Promise<{ sub: string; name: string; email?: string; picture?: string }> {
	const res = await fetch("https://api.linkedin.com/v2/userinfo", {
		headers: { Authorization: `Bearer ${accessToken}` },
	});

	if (!res.ok) {
		throw new Error(`LinkedIn userinfo failed: ${res.status}`);
	}

	return res.json() as Promise<{
		sub: string;
		name: string;
		email?: string;
		picture?: string;
	}>;
}

export async function hashId(value: string): Promise<string> {
	const encoder = new TextEncoder();
	const data = encoder.encode(value);
	const hash = await crypto.subtle.digest("SHA-256", data);
	return Array.from(new Uint8Array(hash))
		.map((b) => b.toString(16).padStart(2, "0"))
		.join("");
}

export async function createSession(
	userId: string,
	db: Database,
): Promise<string> {
	const id = ulid();
	const expiresAt = new Date(
		Date.now() + 30 * 24 * 60 * 60 * 1000,
	).toISOString(); // 30 days

	await db.insert(sessions).values({ id, userId, expiresAt });
	return id;
}

export async function validateSession(
	token: string,
	db: Database,
): Promise<{
	id: string;
	handle: string;
	companyId: string | null;
	trustTier: string;
} | null> {
	const result = await db
		.select({
			sessionId: sessions.id,
			expiresAt: sessions.expiresAt,
			userId: users.id,
			handle: users.handle,
			companyId: users.companyId,
			trustTier: users.trustTier,
		})
		.from(sessions)
		.innerJoin(users, eq(sessions.userId, users.id))
		.where(eq(sessions.id, token))
		.get();

	if (!result) return null;
	if (new Date(result.expiresAt) < new Date()) {
		await db.delete(sessions).where(eq(sessions.id, token));
		return null;
	}

	return {
		id: result.userId,
		handle: result.handle,
		companyId: result.companyId,
		trustTier: result.trustTier,
	};
}

export async function destroySession(
	token: string,
	db: Database,
): Promise<void> {
	await db.delete(sessions).where(eq(sessions.id, token));
}
