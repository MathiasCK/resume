import { createRevalidateHandler } from "@resume/utils";
import { revalidatePath, revalidateTag } from "next/cache";
import { env } from "~/lib/env";

/**
 * The builder calls this after every CMS save, which is what makes an edit
 * live here without a deploy. Without a secret configured there is nothing to
 * authenticate against, so the route refuses everything rather than trusting
 * an empty string.
 */
export const GET = env.REVALIDATE_SECRET
	? createRevalidateHandler({
			secret: env.REVALIDATE_SECRET,
			revalidateTag: (tag) => revalidateTag(tag, "max"),
			revalidatePath,
			log: ({ tags }) => console.log("Revalidated", tags.join(", ")),
		}).GET
	: () => new Response("Revalidation is not configured", { status: 503 });
