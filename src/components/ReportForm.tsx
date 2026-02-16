import { useState, useEffect, useRef, type FormEvent, type ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface Company {
	id: string;
	name: string;
	slug: string;
}

interface ScoreFieldProps {
	label: string;
	value: number;
	onChange: (value: number) => void;
}

function ScoreField({ label, value, onChange }: ScoreFieldProps) {
	return (
		<div className="space-y-2">
			<Label htmlFor={label} className="flex items-center justify-between">
				<span>{label}</span>
				<span className="font-bold text-lg">{value}</span>
			</Label>
			<input
				type="range"
				id={label}
				min="1"
				max="5"
				step="1"
				value={value}
				onChange={(e) => onChange(Number(e.target.value))}
				className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-gray-200 accent-blue-600"
			/>
			<div className="flex justify-between text-xs text-gray-500">
				<span>1</span>
				<span>2</span>
				<span>3</span>
				<span>4</span>
				<span>5</span>
			</div>
		</div>
	);
}

export function ReportForm() {
	const [companyQuery, setCompanyQuery] = useState("");
	const [companies, setCompanies] = useState<Company[]>([]);
	const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
	const [showDropdown, setShowDropdown] = useState(false);
	const [isSearching, setIsSearching] = useState(false);
	const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	const [scores, setScores] = useState({
		overall: 3,
		variety: 3,
		quality: 3,
		stocking: 3,
		dietary: 3,
		beverage: 3,
		ambience: 3,
		value: 3,
	});

	const [trend, setTrend] = useState<"improving" | "stable" | "declining" | "">("");
	const [vibeText, setVibeText] = useState("");
	const [photos, setPhotos] = useState<File[]>([]);
	const [photoPreviewUrls, setPhotoPreviewUrls] = useState<string[]>([]);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		if (companyQuery.length < 2) {
			setCompanies([]);
			setShowDropdown(false);
			return;
		}

		if (searchTimeoutRef.current) {
			clearTimeout(searchTimeoutRef.current);
		}

		searchTimeoutRef.current = setTimeout(async () => {
			setIsSearching(true);
			try {
				const response = await fetch(`/api/companies?q=${encodeURIComponent(companyQuery)}`);
				if (response.ok) {
					const data = await response.json();
					setCompanies(data.companies || []);
					setShowDropdown(true);
				}
			} catch (err) {
				console.error("Failed to search companies:", err);
			} finally {
				setIsSearching(false);
			}
		}, 300);
	}, [companyQuery]);

	const handleCompanySelect = (company: Company) => {
		setSelectedCompany(company);
		setCompanyQuery(company.name);
		setShowDropdown(false);
	};

	const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
		const files = Array.from(e.target.files || []);
		if (files.length + photos.length > 5) {
			setError("Maximum 5 photos allowed");
			return;
		}

		const validFiles = files.filter((file) => {
			if (!file.type.startsWith("image/")) {
				return false;
			}
			if (file.size > 5 * 1024 * 1024) {
				setError("Each photo must be under 5MB");
				return false;
			}
			return true;
		});

		setPhotos([...photos, ...validFiles]);

		const newPreviewUrls = validFiles.map((file) => URL.createObjectURL(file));
		setPhotoPreviewUrls([...photoPreviewUrls, ...newPreviewUrls]);
	};

	const removePhoto = (index: number) => {
		URL.revokeObjectURL(photoPreviewUrls[index]);
		setPhotos(photos.filter((_, i) => i !== index));
		setPhotoPreviewUrls(photoPreviewUrls.filter((_, i) => i !== index));
	};

	const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		setError(null);

		if (!selectedCompany) {
			setError("Please select a company");
			return;
		}

		setIsSubmitting(true);

		try {
			const reportData = {
				companyId: selectedCompany.id,
				overallScore: scores.overall,
				varietyScore: scores.variety,
				qualityScore: scores.quality,
				stockingScore: scores.stocking,
				dietaryScore: scores.dietary,
				beverageScore: scores.beverage,
				ambienceScore: scores.ambience,
				valueScore: scores.value,
				...(trend && { trend }),
				...(vibeText && { vibeText }),
			};

			const response = await fetch("/api/reports", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(reportData),
			});

			if (!response.ok) {
				const data = await response.json();
				throw new Error(data.error || "Failed to create report");
			}

			const { report } = await response.json();

			// Upload photos if any
			if (photos.length > 0) {
				await Promise.all(
					photos.map(async (photo) => {
						const formData = new FormData();
						formData.append("file", photo);
						formData.append("reportId", report.id);

						await fetch("/api/upload/presign", {
							method: "POST",
							body: formData,
						});
					})
				);
			}

			// Redirect to the report page
			window.location.href = `/report/${report.id}`;
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to submit report");
			setIsSubmitting(false);
		}
	};

	return (
		<Card className="w-full max-w-3xl mx-auto">
			<CardHeader>
				<CardTitle>Submit a Snacks Report</CardTitle>
			</CardHeader>
			<CardContent>
				<form onSubmit={handleSubmit} className="space-y-6">
					{error && (
						<div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">
							{error}
						</div>
					)}

					{/* Company Search */}
					<div className="space-y-2 relative">
						<Label htmlFor="company">Company</Label>
						<Input
							id="company"
							type="text"
							value={companyQuery}
							onChange={(e) => {
								setCompanyQuery(e.target.value);
								setSelectedCompany(null);
							}}
							placeholder="Search for a company..."
							className={cn(
								selectedCompany && "border-green-500"
							)}
						/>
						{isSearching && (
							<div className="absolute right-3 top-10 text-sm text-gray-500">
								Searching...
							</div>
						)}
						{showDropdown && companies.length > 0 && (
							<div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-auto">
								{companies.map((company) => (
									<button
										key={company.id}
										type="button"
										onClick={() => handleCompanySelect(company)}
										className="w-full text-left px-4 py-2 hover:bg-gray-100 transition-colors"
									>
										{company.name}
									</button>
								))}
							</div>
						)}
					</div>

					{/* Scores */}
					<div className="space-y-4">
						<h3 className="text-lg font-semibold">Scores</h3>
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<ScoreField
								label="Overall"
								value={scores.overall}
								onChange={(v) => setScores({ ...scores, overall: v })}
							/>
							<ScoreField
								label="Variety"
								value={scores.variety}
								onChange={(v) => setScores({ ...scores, variety: v })}
							/>
							<ScoreField
								label="Quality"
								value={scores.quality}
								onChange={(v) => setScores({ ...scores, quality: v })}
							/>
							<ScoreField
								label="Stocking"
								value={scores.stocking}
								onChange={(v) => setScores({ ...scores, stocking: v })}
							/>
							<ScoreField
								label="Dietary Options"
								value={scores.dietary}
								onChange={(v) => setScores({ ...scores, dietary: v })}
							/>
							<ScoreField
								label="Beverage"
								value={scores.beverage}
								onChange={(v) => setScores({ ...scores, beverage: v })}
							/>
							<ScoreField
								label="Ambience"
								value={scores.ambience}
								onChange={(v) => setScores({ ...scores, ambience: v })}
							/>
							<ScoreField
								label="Value"
								value={scores.value}
								onChange={(v) => setScores({ ...scores, value: v })}
							/>
						</div>
					</div>

					{/* Trend */}
					<div className="space-y-2">
						<Label htmlFor="trend">Trend</Label>
						<Select value={trend} onValueChange={(v) => setTrend(v as typeof trend)}>
							<SelectTrigger id="trend">
								<SelectValue placeholder="Select trend (optional)" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="improving">📈 Improving</SelectItem>
								<SelectItem value="stable">➡️ Stable</SelectItem>
								<SelectItem value="declining">📉 Declining</SelectItem>
							</SelectContent>
						</Select>
					</div>

					{/* Vibe Text */}
					<div className="space-y-2">
						<Label htmlFor="vibe">Vibe (optional)</Label>
						<Textarea
							id="vibe"
							value={vibeText}
							onChange={(e) => setVibeText(e.target.value)}
							placeholder="Describe the snack situation, culture, or anything noteworthy..."
							rows={4}
							maxLength={2000}
						/>
						<p className="text-xs text-gray-500 text-right">
							{vibeText.length}/2000
						</p>
					</div>

					{/* Photo Upload */}
					<div className="space-y-2">
						<Label htmlFor="photos">Photos (optional, max 5)</Label>
						<Input
							id="photos"
							type="file"
							accept="image/*"
							multiple
							onChange={handlePhotoChange}
							disabled={photos.length >= 5}
						/>
						{photoPreviewUrls.length > 0 && (
							<div className="grid grid-cols-3 gap-2 mt-3">
								{photoPreviewUrls.map((url, index) => (
									<div key={index} className="relative">
										<img
											src={url}
											alt={`Preview ${index + 1}`}
											className="w-full h-24 object-cover rounded-lg"
										/>
										<button
											type="button"
											onClick={() => removePhoto(index)}
											className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600"
										>
											×
										</button>
									</div>
								))}
							</div>
						)}
					</div>

					{/* Submit Button */}
					<Button
						type="submit"
						className="w-full"
						disabled={isSubmitting || !selectedCompany}
					>
						{isSubmitting ? "Submitting..." : "Submit Report"}
					</Button>
				</form>
			</CardContent>
		</Card>
	);
}
