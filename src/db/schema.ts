import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

// ─── Users ──────────────────────────────────────────────────────────────────
export const users = sqliteTable("users", {
	id: text("id").primaryKey(), // ULID
	handle: text("handle").notNull().unique(),
	authProvider: text("auth_provider").notNull().default("linkedin"),
	authHash: text("auth_hash").notNull().unique(),
	companyId: text("company_id").references(() => companies.id),
	trustTier: text("trust_tier").notNull().default("basic"), // basic | verified | trusted
	createdAt: text("created_at")
		.notNull()
		.$defaultFn(() => new Date().toISOString()),
	updatedAt: text("updated_at")
		.notNull()
		.$defaultFn(() => new Date().toISOString()),
});

// ─── Sessions ───────────────────────────────────────────────────────────────
export const sessions = sqliteTable("sessions", {
	id: text("id").primaryKey(), // ULID
	userId: text("user_id")
		.notNull()
		.references(() => users.id),
	expiresAt: text("expires_at").notNull(),
	createdAt: text("created_at")
		.notNull()
		.$defaultFn(() => new Date().toISOString()),
});

// ─── Companies ──────────────────────────────────────────────────────────────
export const companies = sqliteTable("companies", {
	id: text("id").primaryKey(), // ULID
	name: text("name").notNull(),
	slug: text("slug").notNull().unique(),
	domain: text("domain"),
	industry: text("industry"),
	sizeBand: text("size_band"), // startup | small | medium | large | enterprise
	logoUrl: text("logo_url"),
	verified: integer("verified", { mode: "boolean" }).notNull().default(false),
	createdAt: text("created_at")
		.notNull()
		.$defaultFn(() => new Date().toISOString()),
	updatedAt: text("updated_at")
		.notNull()
		.$defaultFn(() => new Date().toISOString()),
});

// ─── Offices ────────────────────────────────────────────────────────────────
export const offices = sqliteTable("offices", {
	id: text("id").primaryKey(), // ULID
	companyId: text("company_id")
		.notNull()
		.references(() => companies.id),
	city: text("city").notNull(),
	stateProvince: text("state_province"),
	country: text("country").notNull(),
	label: text("label"), // e.g. "HQ", "Building 43"
	createdAt: text("created_at")
		.notNull()
		.$defaultFn(() => new Date().toISOString()),
	updatedAt: text("updated_at")
		.notNull()
		.$defaultFn(() => new Date().toISOString()),
});

// ─── Reports ────────────────────────────────────────────────────────────────
export const reports = sqliteTable("reports", {
	id: text("id").primaryKey(), // ULID
	userId: text("user_id")
		.notNull()
		.references(() => users.id),
	companyId: text("company_id")
		.notNull()
		.references(() => companies.id),
	officeId: text("office_id").references(() => offices.id),
	// Score columns (1-5 scale)
	overallScore: integer("overall_score").notNull(),
	varietyScore: integer("variety_score").notNull(),
	qualityScore: integer("quality_score").notNull(),
	stockingScore: integer("stocking_score").notNull(),
	dietaryScore: integer("dietary_score").notNull(),
	beverageScore: integer("beverage_score").notNull(),
	ambienceScore: integer("ambience_score").notNull(),
	valueScore: integer("value_score").notNull(),
	// Additional fields
	trend: text("trend"), // improving | stable | declining
	vibeText: text("vibe_text"),
	isVerified: integer("is_verified", { mode: "boolean" })
		.notNull()
		.default(false),
	status: text("status").notNull().default("active"), // active | hidden | flagged
	createdAt: text("created_at")
		.notNull()
		.$defaultFn(() => new Date().toISOString()),
	updatedAt: text("updated_at")
		.notNull()
		.$defaultFn(() => new Date().toISOString()),
});

// ─── Report Photos ──────────────────────────────────────────────────────────
export const reportPhotos = sqliteTable("report_photos", {
	id: text("id").primaryKey(), // ULID
	reportId: text("report_id")
		.notNull()
		.references(() => reports.id),
	r2Key: text("r2_key").notNull(),
	url: text("url").notNull(),
	moderationStatus: text("moderation_status").notNull().default("pending"), // pending | approved | rejected
	altText: text("alt_text"),
	createdAt: text("created_at")
		.notNull()
		.$defaultFn(() => new Date().toISOString()),
	updatedAt: text("updated_at")
		.notNull()
		.$defaultFn(() => new Date().toISOString()),
});

// ─── Comments ───────────────────────────────────────────────────────────────
export const comments = sqliteTable("comments", {
	id: text("id").primaryKey(), // ULID
	reportId: text("report_id")
		.notNull()
		.references(() => reports.id),
	userId: text("user_id")
		.notNull()
		.references(() => users.id),
	parentCommentId: text("parent_comment_id"),
	body: text("body").notNull(),
	status: text("status").notNull().default("active"), // active | hidden | flagged
	createdAt: text("created_at")
		.notNull()
		.$defaultFn(() => new Date().toISOString()),
	updatedAt: text("updated_at")
		.notNull()
		.$defaultFn(() => new Date().toISOString()),
});

// ─── Reactions ──────────────────────────────────────────────────────────────
export const reactions = sqliteTable("reactions", {
	id: text("id").primaryKey(), // ULID
	reportId: text("report_id")
		.notNull()
		.references(() => reports.id),
	userId: text("user_id")
		.notNull()
		.references(() => users.id),
	type: text("type").notNull(), // e.g. "🍕", "😋", "👎"
	createdAt: text("created_at")
		.notNull()
		.$defaultFn(() => new Date().toISOString()),
});

// ─── Company Scores (aggregated) ────────────────────────────────────────────
export const companyScores = sqliteTable("company_scores", {
	id: text("id").primaryKey(), // ULID
	companyId: text("company_id")
		.notNull()
		.references(() => companies.id),
	officeId: text("office_id").references(() => offices.id),
	// Aggregated score columns
	overallScore: real("overall_score"),
	varietyScore: real("variety_score"),
	qualityScore: real("quality_score"),
	stockingScore: real("stocking_score"),
	dietaryScore: real("dietary_score"),
	beverageScore: real("beverage_score"),
	ambienceScore: real("ambience_score"),
	valueScore: real("value_score"),
	// Trends
	trend30d: text("trend_30d"), // improving | stable | declining
	trend90d: text("trend_90d"),
	reportCount: integer("report_count").notNull().default(0),
	lastReportAt: text("last_report_at"),
	createdAt: text("created_at")
		.notNull()
		.$defaultFn(() => new Date().toISOString()),
	updatedAt: text("updated_at")
		.notNull()
		.$defaultFn(() => new Date().toISOString()),
});

// ─── Flags ──────────────────────────────────────────────────────────────────
export const flags = sqliteTable("flags", {
	id: text("id").primaryKey(), // ULID
	targetType: text("target_type").notNull(), // report | comment | photo
	targetId: text("target_id").notNull(),
	userId: text("user_id")
		.notNull()
		.references(() => users.id),
	reason: text("reason").notNull(),
	note: text("note"),
	createdAt: text("created_at")
		.notNull()
		.$defaultFn(() => new Date().toISOString()),
});
