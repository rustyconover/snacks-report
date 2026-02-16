import { ulid } from "ulidx";

export function generateR2Key(reportId: string, filename: string): string {
	const ext = filename.split(".").pop()?.toLowerCase() ?? "jpg";
	return `reports/${reportId}/${ulid()}.${ext}`;
}

export async function uploadToR2(
	r2: R2Bucket,
	key: string,
	body: ArrayBuffer | ReadableStream,
	contentType: string,
): Promise<string> {
	await r2.put(key, body, {
		httpMetadata: { contentType },
	});
	return key;
}

export function getPublicUrl(key: string, customDomain?: string): string {
	if (customDomain) {
		return `https://${customDomain}/${key}`;
	}
	return `/api/upload/${key}`;
}
