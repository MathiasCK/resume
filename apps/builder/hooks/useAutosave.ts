"use client";

import { useEffect, useRef, useState } from "react";
import { AUTOSAVE_DELAY } from "~/lib/constants";

export type AutosaveState = "idle" | "dirty" | "saving" | "saved" | "error";

/**
 * Persists `value` once typing stops, the same contract the document editor
 * runs on. The value it was handed first is taken as already saved, so merely
 * opening a form never writes — and comparison is on the serialized value, not
 * the reference, so a re-render that rebuilds an equal object is not an edit.
 */
export const useAutosave = <T>(
	value: T,
	save: (next: T) => Promise<unknown>,
) => {
	const [state, setState] = useState<AutosaveState>("idle");
	const lastSaved = useRef(JSON.stringify(value));
	// Held in a ref so an inline arrow doesn't restart the timer every render.
	const saveRef = useRef(save);

	useEffect(() => {
		saveRef.current = save;
	});

	useEffect(() => {
		const serialized = JSON.stringify(value);

		if (serialized === lastSaved.current) return;

		setState("dirty");

		const timeout = setTimeout(async () => {
			lastSaved.current = serialized;
			setState("saving");

			try {
				await saveRef.current(value);
				setState("saved");
			} catch {
				// Cleared so the next keystroke retries rather than assuming the
				// value made it to the database.
				lastSaved.current = "";
				setState("error");
			}
		}, AUTOSAVE_DELAY);

		return () => clearTimeout(timeout);
	}, [value]);

	return state;
};
