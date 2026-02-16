/// <reference path="../.astro/types.d.ts" />

type D1Database = import("@cloudflare/workers-types").D1Database;
type R2Bucket = import("@cloudflare/workers-types").R2Bucket;

type Runtime = import("@astrojs/cloudflare").Runtime<{
	DB: D1Database;
	R2: R2Bucket;
	ASSETS: Fetcher;
	LINKEDIN_CLIENT_ID: string;
	LINKEDIN_CLIENT_SECRET: string;
	LINKEDIN_REDIRECT_URI: string;
	SESSION_SECRET: string;
}>;

declare namespace App {
	interface Locals extends Runtime {
		user: {
			id: string;
			handle: string;
			companyId: string | null;
			trustTier: string;
		} | null;
	}
}
