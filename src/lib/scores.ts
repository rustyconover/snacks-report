import { eq } from "drizzle-orm";
import { ulid } from "ulidx";
import type { Database } from "@/db";
import { companyScores, reports } from "@/db/schema";

const SCORE_COLUMNS = [
	"overallScore",
	"varietyScore",
	"qualityScore",
	"stockingScore",
	"dietaryScore",
	"beverageScore",
	"ambienceScore",
	"valueScore",
] as const;

const HALF_LIFE_DAYS = 90;

function recencyWeight(createdAt: string): number {
	const ageMs = Date.now() - new Date(createdAt).getTime();
	const ageDays = ageMs / (1000 * 60 * 60 * 24);
	return Math.exp((-Math.LN2 * ageDays) / HALF_LIFE_DAYS);
}

export async function recalculateCompanyScores(
	companyId: string,
	db: Database,
	officeId?: string,
): Promise<void> {
	const companyReports = await db
		.select()
		.from(reports)
		.where(eq(reports.companyId, companyId))
		.all();

	const relevantReports = officeId
		? companyReports.filter((r) => r.officeId === officeId)
		: companyReports;

	if (relevantReports.length === 0) return;

	const weighted: Record<string, number> = {};
	let totalWeight = 0;

	for (const report of relevantReports) {
		const w = recencyWeight(report.createdAt);
		totalWeight += w;

		for (const col of SCORE_COLUMNS) {
			weighted[col] = (weighted[col] ?? 0) + report[col] * w;
		}
	}

	const scores: Record<string, number | null> = {};
	for (const col of SCORE_COLUMNS) {
		scores[col] = totalWeight > 0 ? (weighted[col] ?? 0) / totalWeight : null;
	}

	// Calculate trend based on last 30 days vs prior 30 days
	const now = Date.now();
	const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;
	const sixtyDaysAgo = now - 60 * 24 * 60 * 60 * 1000;

	const recent = relevantReports.filter(
		(r) => new Date(r.createdAt).getTime() > thirtyDaysAgo,
	);
	const prior = relevantReports.filter(
		(r) => {
			const t = new Date(r.createdAt).getTime();
			return t > sixtyDaysAgo && t <= thirtyDaysAgo;
		},
	);

	const avgRecent =
		recent.length > 0
			? recent.reduce((s, r) => s + r.overallScore, 0) / recent.length
			: null;
	const avgPrior =
		prior.length > 0
			? prior.reduce((s, r) => s + r.overallScore, 0) / prior.length
			: null;

	let trend30d: string | null = null;
	if (avgRecent !== null && avgPrior !== null) {
		const diff = avgRecent - avgPrior;
		trend30d = diff > 0.25 ? "improving" : diff < -0.25 ? "declining" : "stable";
	}

	const lastReport = relevantReports
		.sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];

	// Upsert company score
	const existing = await db
		.select()
		.from(companyScores)
		.where(eq(companyScores.companyId, companyId))
		.get();

	if (existing) {
		await db
			.update(companyScores)
			.set({
				overallScore: scores.overallScore,
				varietyScore: scores.varietyScore,
				qualityScore: scores.qualityScore,
				stockingScore: scores.stockingScore,
				dietaryScore: scores.dietaryScore,
				beverageScore: scores.beverageScore,
				ambienceScore: scores.ambienceScore,
				valueScore: scores.valueScore,
				trend30d,
				reportCount: relevantReports.length,
				lastReportAt: lastReport?.createdAt ?? null,
				updatedAt: new Date().toISOString(),
			})
			.where(eq(companyScores.id, existing.id));
	} else {
		await db.insert(companyScores).values({
			id: ulid(),
			companyId,
			officeId: officeId ?? null,
			overallScore: scores.overallScore,
			varietyScore: scores.varietyScore,
			qualityScore: scores.qualityScore,
			stockingScore: scores.stockingScore,
			dietaryScore: scores.dietaryScore,
			beverageScore: scores.beverageScore,
			ambienceScore: scores.ambienceScore,
			valueScore: scores.valueScore,
			trend30d,
			reportCount: relevantReports.length,
			lastReportAt: lastReport?.createdAt ?? null,
		});
	}
}
