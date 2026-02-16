import type { APIRoute } from "astro";
import { ulid } from "ulidx";
import { createDb } from "@/db";
import { reportPhotos } from "@/db/schema";
import { generateR2Key, uploadToR2 } from "@/lib/r2";

export const POST: APIRoute = async (context) => {
	const user = context.locals.user;
	if (!user) {
		return new Response(JSON.stringify({ error: "Unauthorized" }), {
			status: 401,
			headers: { "Content-Type": "application/json" },
		});
	}

	const formData = await context.request.formData();
	const file = formData.get("file") as File | null;
	const reportId = formData.get("reportId") as string | null;

	if (!file || !reportId) {
		return new Response(
			JSON.stringify({ error: "Missing file or reportId" }),
			{
				status: 400,
				headers: { "Content-Type": "application/json" },
			},
		);
	}

	// Validate file type
	const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
	if (!allowedTypes.includes(file.type)) {
		return new Response(
			JSON.stringify({ error: "Invalid file type. Use JPEG, PNG, WebP, or GIF." }),
			{
				status: 400,
				headers: { "Content-Type": "application/json" },
			},
		);
	}

	// Max 5MB
	if (file.size > 5 * 1024 * 1024) {
		return new Response(
			JSON.stringify({ error: "File too large. Max 5MB." }),
			{
				status: 400,
				headers: { "Content-Type": "application/json" },
			},
		);
	}

	const env = context.locals.runtime.env;
	const key = generateR2Key(reportId, file.name);

	await uploadToR2(env.R2, key, await file.arrayBuffer(), file.type);

	const db = createDb(env.DB);
	const photoId = ulid();

	await db.insert(reportPhotos).values({
		id: photoId,
		reportId,
		r2Key: key,
		url: `/api/upload/${key}`,
	});

	return new Response(
		JSON.stringify({
			photo: {
				id: photoId,
				url: `/api/upload/${key}`,
				r2Key: key,
			},
		}),
		{
			status: 201,
			headers: { "Content-Type": "application/json" },
		},
	);
};
