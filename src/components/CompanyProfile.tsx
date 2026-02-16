import { ReportCard } from "@/components/ReportCard";
import { ScoreDisplay } from "@/components/ScoreDisplay";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface Company {
	id: string;
	name: string;
	slug: string;
	domain: string | null;
	industry: string | null;
	sizeBand: string | null;
	logoUrl: string | null;
	verified: boolean;
}

interface Scores {
	overallScore: number | null;
	varietyScore: number | null;
	qualityScore: number | null;
	stockingScore: number | null;
	dietaryScore: number | null;
	beverageScore: number | null;
	ambienceScore: number | null;
	valueScore: number | null;
	trend30d: string | null;
	reportCount: number;
}

interface Report {
	id: string;
	companyId: string;
	overallScore: number;
	varietyScore: number;
	qualityScore: number;
	stockingScore: number;
	dietaryScore: number;
	beverageScore: number;
	ambienceScore: number;
	valueScore: number;
	trend?: "improving" | "stable" | "declining";
	vibeText?: string;
	createdAt: string;
}

interface CompanyProfileProps {
	company: Company;
	scores: Scores | null;
	recentReports: Report[];
}

const SCORE_LABELS: { key: keyof Scores; label: string }[] = [
	{ key: "overallScore", label: "Overall" },
	{ key: "varietyScore", label: "Variety" },
	{ key: "qualityScore", label: "Quality" },
	{ key: "stockingScore", label: "Stocking" },
	{ key: "dietaryScore", label: "Dietary Options" },
	{ key: "beverageScore", label: "Beverages" },
	{ key: "ambienceScore", label: "Ambience" },
	{ key: "valueScore", label: "Value" },
];

export function CompanyProfile({
	company,
	scores,
	recentReports,
}: CompanyProfileProps) {
	return (
		<div className="space-y-8">
			{/* Company Header */}
			<div className="border-b border-border pb-6">
				<div className="flex items-start gap-4">
					{company.logoUrl && (
						<img
							src={company.logoUrl}
							alt={`${company.name} logo`}
							className="w-16 h-16 rounded-lg object-cover"
						/>
					)}
					<div className="flex-1">
						<div className="flex items-center gap-3 mb-2">
							<h1 className="text-3xl font-bold">{company.name}</h1>
							{company.verified && (
								<Badge variant="default">Verified</Badge>
							)}
						</div>
						<div className="flex items-center gap-2 text-sm">
							{company.industry && (
								<Badge variant="secondary">{company.industry}</Badge>
							)}
							{company.sizeBand && (
								<Badge variant="outline">{company.sizeBand}</Badge>
							)}
							{company.domain && (
								<span className="text-muted-foreground">
									{company.domain}
								</span>
							)}
						</div>
					</div>
				</div>
			</div>

			{/* Scores Section */}
			{scores && (
				<div className="space-y-4">
					<div className="flex items-center justify-between">
						<h2 className="text-2xl font-semibold">Scores</h2>
						<div className="flex items-center gap-4">
							{scores.trend30d && (
								<span
									className={
										scores.trend30d === "improving"
											? "text-green-600"
											: scores.trend30d === "declining"
												? "text-red-600"
												: "text-muted-foreground"
									}
								>
									{scores.trend30d === "improving"
										? "Improving"
										: scores.trend30d === "declining"
											? "Declining"
											: "Stable"}{" "}
									(30d)
								</span>
							)}
							<span className="text-sm text-muted-foreground">
								{scores.reportCount}{" "}
								{scores.reportCount === 1 ? "report" : "reports"}
							</span>
						</div>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
						{SCORE_LABELS.map(
							({ key, label }) =>
								scores[key] != null && (
									<ScoreDisplay
										key={key}
										label={label}
										score={scores[key] as number}
									/>
								),
						)}
					</div>
				</div>
			)}

			{/* Recent Reports */}
			<div className="space-y-4">
				<div className="flex items-center justify-between">
					<h2 className="text-2xl font-semibold">Recent Reports</h2>
					<Button asChild>
						<a href="/submit">Submit a Report</a>
					</Button>
				</div>

				{recentReports.length > 0 ? (
					<div className="space-y-4">
						{recentReports.map((report) => (
							<ReportCard
								key={report.id}
								report={{
									...report,
									companyName: company.name,
									companySlug: company.slug,
								}}
							/>
						))}
					</div>
				) : (
					<div className="text-center py-12 bg-muted rounded-lg">
						<p className="text-muted-foreground">
							No reports yet for this company.
						</p>
						<Button asChild className="mt-4">
							<a href="/submit">Be the first to report</a>
						</Button>
					</div>
				)}
			</div>
		</div>
	);
}
