type Tree = Record<string, unknown>;

const isObject = (value: unknown): value is Tree =>
	typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * A message catalog in and out of one-string-per-row storage.
 *
 * Arrays survive the round trip as numeric segments — `hero.lines.0`,
 * `about.stats.1.label` — which keeps the editor to a single input per row
 * while letting a paragraph be added or dropped by adding or deleting a key.
 */
export const flattenMessages = (
	tree: Tree,
	prefix = "",
): Record<string, string> => {
	const out: Record<string, string> = {};

	const walk = (value: unknown, path: string) => {
		if (isObject(value)) {
			for (const [key, child] of Object.entries(value)) {
				walk(child, path ? `${path}.${key}` : key);
			}

			return;
		}

		if (Array.isArray(value)) {
			value.forEach((child, index) => walk(child, `${path}.${index}`));

			return;
		}

		out[path] = String(value ?? "");
	};

	walk(tree, prefix);

	return out;
};

/**
 * The inverse. A node whose keys are all contiguous indices from 0 comes back
 * as an array; anything else stays an object, so a key that happens to be
 * numeric in a non-list position isn't mangled.
 */
export const nestMessages = (rows: Record<string, string>): Tree => {
	const root: Tree = {};

	for (const [key, value] of Object.entries(rows)) {
		const parts = key.split(".");
		const leaf = parts.pop();

		if (leaf === undefined) continue;

		let node = root;

		for (const part of parts) {
			// A key written over a branch ("a.b" alongside "a.b.c") would otherwise
			// put a string where an object has to go.
			if (!isObject(node[part])) node[part] = {};
			node = node[part] as Tree;
		}

		node[leaf] = value;
	}

	const arrayify = (value: unknown): unknown => {
		if (!isObject(value)) return value;

		const entries = Object.entries(value).map(
			([key, child]) => [key, arrayify(child)] as const,
		);
		const indices = entries.map(([key]) => Number(key));
		const isList =
			entries.length > 0 &&
			indices.every((index) => Number.isInteger(index) && index >= 0) &&
			new Set(indices).size === entries.length &&
			Math.max(...indices) === entries.length - 1;

		if (isList) {
			return entries
				.sort(([a], [b]) => Number(a) - Number(b))
				.map(([, child]) => child);
		}

		return Object.fromEntries(entries);
	};

	return arrayify(root) as Tree;
};

/** `override` wins key by key, with `base` filling every gap it leaves. */
export const mergeMessages = (base: Tree, override: Tree): Tree => {
	const out: Tree = { ...base };

	for (const [key, value] of Object.entries(override)) {
		const existing = out[key];

		out[key] =
			isObject(existing) && isObject(value)
				? mergeMessages(existing, value)
				: value;
	}

	return out;
};
