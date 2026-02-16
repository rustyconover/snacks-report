import { cn } from "@/lib/utils";

interface ScoreDisplayProps {
	label: string;
	score: number;
	size?: "sm" | "md";
}

export function ScoreDisplay({ label, score, size = "md" }: ScoreDisplayProps) {
	const getColorClass = (score: number) => {
		if (score >= 4.5) return "bg-green-500";
		if (score >= 3.5) return "bg-lime-500";
		if (score >= 2.5) return "bg-yellow-500";
		if (score >= 1.5) return "bg-orange-500";
		return "bg-red-500";
	};

	const percentage = (score / 5) * 100;

	return (
		<div className={cn("flex flex-col gap-1", size === "sm" ? "text-sm" : "text-base")}>
			<div className="flex items-center justify-between">
				<span className="font-medium text-gray-700">{label}</span>
				<span className={cn("font-semibold", size === "sm" ? "text-sm" : "text-lg")}>
					{score.toFixed(1)}
				</span>
			</div>
			<div className="relative h-2 w-full overflow-hidden rounded-full bg-gray-200">
				<div
					className={cn("h-full transition-all duration-300", getColorClass(score))}
					style={{ width: `${percentage}%` }}
				/>
			</div>
		</div>
	);
}
