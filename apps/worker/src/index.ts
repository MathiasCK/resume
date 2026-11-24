import { tryCatch } from "@resume/utils";
import { Hono } from "hono";
import { ofetch } from "ofetch";

const RETRY_DELAY_SECONDS = 30;

type RevalidationJob = { tags: string[] };

type Target = { name: string; origin: string; secret: string };

const log = (data: Record<string, unknown>) =>
	console.log(JSON.stringify(data));

const logError = (data: Record<string, unknown>) =>
	console.error(JSON.stringify(data));

const sha256 = (value: string) =>
	crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));

/** Hashed first so that a difference in length is not itself observable. */
const secretMatches = async (presented: string, expected: string) =>
	crypto.subtle.timingSafeEqual(
		await sha256(presented),
		await sha256(expected),
	);

const bearer = (header: string | undefined) =>
	header?.startsWith("Bearer ") ? header.slice(7) : "";

const targetsFor = (env: Env): Target[] =>
	[
		{
			name: "portfolio",
			origin: env.PORTFOLIO_URL,
			secret: env.REVALIDATE_SECRET,
		},
	].filter((target) => target.origin && target.secret);

const deliver = async (target: Target, tags: string[]) => {
	const [, error] = await tryCatch(
		ofetch(new URL("/api/revalidate", target.origin).toString(), {
			query: { tag: tags },
			headers: { Authorization: `Bearer ${target.secret}` },
		}),
	);

	if (error) {
		logError({
			event: "undelivered",
			target: target.name,
			tags,
			error: error.message,
		});

		return false;
	}

	log({ event: "delivered", target: target.name, tags });

	return true;
};

const app = new Hono<{ Bindings: Env }>();

app.post("/revalidate", async (c) => {
	const expected = c.env.WORKER_SECRET;

	if (!expected) {
		logError({ event: "missing", key: "WORKER_SECRET" });

		return c.json({ error: "Worker is not configured" }, 503);
	}

	if (!(await secretMatches(bearer(c.req.header("Authorization")), expected))) {
		return c.json({ error: "Unauthorized" }, 401);
	}

	const [body] = await tryCatch(c.req.json<{ tags?: unknown }>());

	const tags = Array.isArray(body?.tags)
		? body.tags.filter((tag): tag is string => typeof tag === "string")
		: [];

	if (tags.length === 0) return c.json({ error: "No tags given" }, 400);

	const [, error] = await tryCatch(
		c.env.REVALIDATION.send({ tags } satisfies RevalidationJob),
	);

	if (error) {
		logError({ event: "not-queued", tags, error: error.message });

		return c.json({ error: "Could not queue the job" }, 502);
	}

	log({ event: "queued", tags });

	return c.json({ queued: true, tags }, 202);
});

app.notFound((c) => c.json({ error: "Not found" }, 404));

app.onError((error, c) => {
	logError({ event: "unhandled", error: error.message });

	return c.json({ error: "Internal error" }, 500);
});

/**
 * Tags are deduplicated across the batch because the CMS autosaves: a minute of
 * typing produces many jobs that all say the same thing, and one revalidation
 * per tag is as good as twenty.
 *
 * A failed delivery retries the whole batch. Re-telling a target that already
 * heard is harmless — revalidation is idempotent — and that is a better trade
 * than tracking per-target state across retries.
 */
const queue = async (batch: MessageBatch<RevalidationJob>, env: Env) => {
	const tags = [...new Set(batch.messages.flatMap(({ body }) => body.tags))];
	const targets = targetsFor(env);

	if (targets.length === 0) {
		logError({ event: "missing", key: "targets" });
		batch.retryAll({ delaySeconds: RETRY_DELAY_SECONDS });

		return;
	}

	const results = await Promise.all(
		targets.map((target) => deliver(target, tags)),
	);

	if (results.includes(false)) {
		batch.retryAll({ delaySeconds: RETRY_DELAY_SECONDS });

		return;
	}

	batch.ackAll();
};

export default {
	fetch: app.fetch,
	queue,
} satisfies ExportedHandler<Env, RevalidationJob>;
