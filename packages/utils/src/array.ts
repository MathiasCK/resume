/** Returns a copy of `items` with the entry at `from` relocated to `to`. */
export const move = <T>(items: T[], from: number, to: number) => {
	const next = [...items];
	const [moved] = next.splice(from, 1);

	next.splice(to, 0, moved);

	return next;
};
