import { useEffect, useState } from "react";
import { ReportCard } from "@/components/ReportCard";
import { Button } from "@/components/ui/button";

interface FeedProps {
	companyId?: string;
}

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
	photos?: { id: string; url: string; altText?: string }[];
}

export function Feed({ companyId }: FeedProps) {
	const [reports, setReports] = useState<Report[]>([]);
	const [page, setPage] = useState(1);
	const [loading, setLoading] = useState(true);
	const [hasMore, setHasMore] = useState(true);

	const fetchReports = async (pageNum: number) => {
		setLoading(true);
		try {
			const params = new URLSearchParams({
				page: pageNum.toString(),
				limit: "20",
			});
			if (companyId) {
				params.append("companyId", companyId);
			}

			const res = await fetch(`/api/reports?${params}`);
			if (!res.ok) throw new Error("Failed to fetch reports");

			const data = await res.json();

			if (pageNum === 1) {
				setReports(data.reports);
			} else {
				setReports((prev) => [...prev, ...data.reports]);
			}

			setHasMore(data.reports.length === 20);
		} catch (error) {
			console.error("Error fetching reports:", error);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchReports(1);
	}, [companyId]);

	const handleLoadMore = () => {
		const nextPage = page + 1;
		setPage(nextPage);
		fetchReports(nextPage);
	};

	if (loading && reports.length === 0) {
		return (
			<div className="flex justify-center py-12">
				<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-foreground" />
			</div>
		);
	}

	if (!loading && reports.length === 0) {
		return (
			<div className="text-center py-12">
				<p className="text-muted-foreground text-lg">
					No reports yet. Be the first to share!
				</p>
			</div>
		);
	}

	return (
		<div className="space-y-6">
			<div className="space-y-4">
				{reports.map((report) => (
					<ReportCard
						key={report.id}
						report={report}
						photos={report.photos}
					/>
				))}
			</div>

			{hasMore && (
				<div className="flex justify-center pt-4">
					<Button onClick={handleLoadMore} disabled={loading}>
						{loading ? "Loading..." : "Load more"}
					</Button>
				</div>
			)}
		</div>
	);
}
