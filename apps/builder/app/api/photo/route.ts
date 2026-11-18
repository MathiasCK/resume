import { put } from "@vercel/blob";
import { headers } from "next/headers";
import { auth } from "~/lib/auth";
import { db } from "~/lib/db";
import { photo } from "~/lib/db/schema";

/** Comfortably under the 4.5 MB request-body limit on a Vercel Function. */
const MAX_BYTES = 4_000_000;

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

const EXTENSIONS: Record<string, string> = {
	"image/jpeg": "jpg",
	"image/png": "png",
	"image/webp": "webp",
};

/** Photos are namespaced per user so one account can't delete another's. */
const prefix = (userId: string) => `photos/${userId}/`;

export const POST = async (request: Request) => {
	const session = await auth.api.getSession({ headers: await headers() });

	if (!session) return new Response("Unauthorized", { status: 401 });

	const form = await request.formData();
	const file = form.get("file");

	if (!(file instanceof File)) {
		return Response.json({ error: "No file uploaded." }, { status: 400 });
	}

	if (!ALLOWED.includes(file.type)) {
		return Response.json(
			{ error: "Use a JPEG, PNG or WebP image." },
			{ status: 415 },
		);
	}

	if (file.size > MAX_BYTES) {
		return Response.json(
			{ error: "That image is over 4 MB — crop or compress it first." },
			{ status: 413 },
		);
	}

	const blob = await put(
		`${prefix(session.user.id)}photo.${EXTENSIONS[file.type]}`,
		file,
		{ access: "public", addRandomSuffix: true },
	);

	const [row] = await db
		.insert(photo)
		.values({ userId: session.user.id, url: blob.url })
		.returning();

	return Response.json(row);
};
