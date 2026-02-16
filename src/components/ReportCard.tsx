import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ScoreDisplay } from "./ScoreDisplay";

interface Report {
	id: string;
	companyId: string;
	companyName?: string;
	companySlug?: string;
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

interface Photo {
	id: string;
	url: string;
	altText?: string;
}

interface ReportCardProps {
	report: Report;
	photos?: Photo[];
	showFull?: boolean;
}

export function ReportCard({ report, photos = [], showFull = false }: ReportCardProps) {
	const getTrendIcon = (trend?: string) => {
		if (!trend) return null;
		if (trend === "improving") return "📈";
		if (trend === "declining") return "📉";
		return "➡️";
	};

	const getTrendColor = (trend?: string) => {
		if (!trend) return "";
		if (trend === "improving") return "text-green-600";
		if (trend === "declining") return "text-red-600";
		return "text-gray-600";
	};

	const formattedDate = new Date(report.createdAt).toLocaleDateString("en-US", {
		year: "numeric",
		month: "short",
		day: "numeric",
	});

	return (
		<Card className="w-full">
			<CardHeader className="pb-3">
				<div className="flex items-start justify-between">
					<div>
						{report.companySlug ? (
							<a
								href={`/company/${report.companySlug}`}
								className="text-xl font-bold text-gray-900 hover:text-blue-600 transition-colors"
							>
								{report.companyName || "Unknown Company"}
							</a>
						) : (
							<h3 className="text-xl font-bold text-gray-900">
								{report.companyName || "Unknown Company"}
							</h3>
						)}
						<p className="text-sm text-gray-500 mt-1">{formattedDate}</p>
					</div>
					<div className="flex flex-col items-end gap-2">
						<div className="flex items-center gap-2">
							<span className="text-sm font-medium text-gray-600">Overall</span>
							<Badge
								variant="secondary"
								className="text-lg font-bold px-3 py-1"
							>
								{report.overallScore}/5
							</Badge>
						</div>
						{report.trend && (
							<div className={`flex items-center gap-1 text-sm font-medium ${getTrendColor(report.trend)}`}>
								<span>{getTrendIcon(report.trend)}</span>
								<span className="capitalize">{report.trend}</span>
							</div>
						)}
					</div>
				</div>
			</CardHeader>

			<CardContent className="space-y-4">
				{showFull ? (
					<div className="grid grid-cols-1 md:grid-cols-2 gap-3">
						<ScoreDisplay label="Variety" score={report.varietyScore} size="sm" />
						<ScoreDisplay label="Quality" score={report.qualityScore} size="sm" />
						<ScoreDisplay label="Stocking" score={report.stockingScore} size="sm" />
						<ScoreDisplay label="Dietary" score={report.dietaryScore} size="sm" />
						<ScoreDisplay label="Beverage" score={report.beverageScore} size="sm" />
						<ScoreDisplay label="Ambience" score={report.ambienceScore} size="sm" />
						<ScoreDisplay label="Value" score={report.valueScore} size="sm" />
					</div>
				) : (
					<div className="flex flex-wrap gap-2">
						<Badge variant="outline">Variety: {report.varietyScore}</Badge>
						<Badge variant="outline">Quality: {report.qualityScore}</Badge>
						<Badge variant="outline">Stocking: {report.stockingScore}</Badge>
						<Badge variant="outline">Dietary: {report.dietaryScore}</Badge>
						<Badge variant="outline">Beverage: {report.beverageScore}</Badge>
						<Badge variant="outline">Ambience: {report.ambienceScore}</Badge>
						<Badge variant="outline">Value: {report.valueScore}</Badge>
					</div>
				)}

				{report.vibeText && (
					<div className="mt-4">
						<p className="text-sm font-semibold text-gray-700 mb-1">Vibe</p>
						<p className="text-gray-800 leading-relaxed">{report.vibeText}</p>
					</div>
				)}

				{photos.length > 0 && (
					<div className="mt-4">
						<p className="text-sm font-semibold text-gray-700 mb-2">Photos</p>
						<div className="grid grid-cols-2 md:grid-cols-3 gap-2">
							{photos.map((photo) => (
								<img
									key={photo.id}
									src={photo.url}
									alt={photo.altText || "Report photo"}
									className="w-full h-32 object-cover rounded-lg"
								/>
							))}
						</div>
					</div>
				)}
			</CardContent>
		</Card>
	);
}
