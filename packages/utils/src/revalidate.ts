/**
 * The receiving half of a cross-app cache bust: one app writes, the other
 * holds the cache, and a bearer-token GET is the whole protocol. Deliberately
 * a GET so it can be fired with `fetch` from anywhere, including a route that
 * has already started streaming.
 */
export type RevalidateHandlerOptions = {
	secret: string;
	revalidateTag: (tag: string) => void;
	revalidatePath: (path: string) => void;
	log?: (data: { tags: string[]; paths: string[] }) => void;
};

export const createRevalidateHandler = ({
	secret,
	revalidateTag,
	revalidatePath,
	log,
}: RevalidateHandlerOptions) => ({
	GET: async (request: Request) => {
		if (request.headers.get("Authorization") !== `Bearer ${secret}`) {
			return new Response("Unauthorized", { status: 401 });
		}

		const { searchParams } = new URL(request.url);
		const tags = searchParams.getAll("tag");
		const paths = searchParams.getAll("path");

		for (const tag of tags) revalidateTag(tag);
		for (const path of paths) revalidatePath(path);

		log?.({ tags, paths });

		return Response.json({ revalidated: true, tags, paths });
	},
});

/**
 * The sending half. Fire-and-forget on purpose: a save in the CMS must not
 * fail because the site it feeds is mid-deploy or unreachable. The cache it
 * failed to bust expires on its own.
 */
export const sendRevalidate = async ({
	origin,
	secret,
	tags = [],
	paths = [],
	onError,
}: {
	origin: string;
	secret: string;
	tags?: string[];
	paths?: string[];
	onError?: (error: unknown) => void;
}) => {
	const url = new URL("/api/revalidate", origin);

	for (const tag of tags) url.searchParams.append("tag", tag);
	for (const path of paths) url.searchParams.append("path", path);

	try {
		const response = await fetch(url, {
			headers: { Authorization: `Bearer ${secret}` },
			cache: "no-store",
		});

		if (!response.ok) {
			onError?.(new Error(`Revalidate responded ${response.status}`));
		}
	} catch (error) {
		onError?.(error);
	}
};
