"use client";

import type {
	CoverLetterContent,
	DocumentContent,
	ResumeContent,
} from "@resume/schemas";
import { move } from "@resume/utils";
import { useMutation } from "@tanstack/react-query";
import { atom, useAtom, useAtomValue, useSetAtom } from "jotai";
import { useCallback, useEffect, useRef } from "react";
import { rpc } from "#rpc";
import { AUTOSAVE_DELAY } from "~/lib/constants";

export type SaveState = "idle" | "dirty" | "saving" | "saved" | "error";

/** The document being edited, live — the preview renders straight off this. */
const contentAtom = atom<DocumentContent | null>(null);

const saveStateAtom = atom<SaveState>("idle");

export const useSaveState = () => useAtomValue(saveStateAtom);

const useTypedContent = <T extends DocumentContent>() => {
	const [content, setContent] = useAtom(contentAtom);

	const update = useCallback(
		(recipe: (previous: T) => T) =>
			setContent((previous) => (previous ? recipe(previous as T) : previous)),
		[setContent],
	);

	return [content as T | null, update] as const;
};

/* -------------------------------------------------------------------------- */
/*                                   Resume                                   */
/* -------------------------------------------------------------------------- */

type ListKey =
	| "experience"
	| "education"
	| "skills"
	| "languages"
	| "hobbies"
	| "links"
	| "references";

type ItemOf<K extends ListKey> = ResumeContent[K][number];

export const useResumeEditor = () => {
	const [content, update] = useTypedContent<ResumeContent>();

	const patch = useCallback(
		(partial: Partial<ResumeContent>) =>
			update((previous) => ({ ...previous, ...partial })),
		[update],
	);

	const addItem = useCallback(
		<K extends ListKey>(key: K, item: ItemOf<K>) =>
			update((previous) => ({
				...previous,
				[key]: [...previous[key], item] as ResumeContent[K],
			})),
		[update],
	);

	/** Bulk append — the library picker adds everything that was ticked at once. */
	const addItems = useCallback(
		<K extends ListKey>(key: K, items: ItemOf<K>[]) =>
			update((previous) => ({
				...previous,
				[key]: [...previous[key], ...items] as ResumeContent[K],
			})),
		[update],
	);

	const updateItem = useCallback(
		<K extends ListKey>(key: K, id: string, partial: Partial<ItemOf<K>>) =>
			update((previous) => ({
				...previous,
				[key]: previous[key].map((item) =>
					item.id === id ? { ...item, ...partial } : item,
				) as ResumeContent[K],
			})),
		[update],
	);

	const removeItem = useCallback(
		<K extends ListKey>(key: K, id: string) =>
			update((previous) => ({
				...previous,
				[key]: previous[key].filter(
					(item) => item.id !== id,
				) as ResumeContent[K],
			})),
		[update],
	);

	const moveItem = useCallback(
		<K extends ListKey>(key: K, from: number, to: number) =>
			update((previous) => ({
				...previous,
				[key]: move(previous[key] as ItemOf<K>[], from, to) as ResumeContent[K],
			})),
		[update],
	);

	return {
		content,
		patch,
		addItem,
		addItems,
		updateItem,
		removeItem,
		moveItem,
	};
};

/* -------------------------------------------------------------------------- */
/*                                Cover letter                                */
/* -------------------------------------------------------------------------- */

export const useCoverLetterEditor = () => {
	const [content, update] = useTypedContent<CoverLetterContent>();

	const patch = useCallback(
		(partial: Partial<CoverLetterContent>) =>
			update((previous) => ({ ...previous, ...partial })),
		[update],
	);

	const setParagraph = useCallback(
		(index: number, value: string) =>
			update((previous) => ({
				...previous,
				paragraphs: previous.paragraphs.map((paragraph, i) =>
					i === index ? value : paragraph,
				),
			})),
		[update],
	);

	const addParagraph = useCallback(
		() =>
			update((previous) => ({
				...previous,
				paragraphs: [...previous.paragraphs, ""],
			})),
		[update],
	);

	const removeParagraph = useCallback(
		(index: number) =>
			update((previous) => ({
				...previous,
				paragraphs: previous.paragraphs.filter((_, i) => i !== index),
			})),
		[update],
	);

	return { content, patch, setParagraph, addParagraph, removeParagraph };
};

export const useEditorContent = () => useAtomValue(contentAtom);

/* -------------------------------------------------------------------------- */
/*                            Hydration + autosave                            */
/* -------------------------------------------------------------------------- */

/**
 * Loads the fetched document into the editor atom, then persists every change
 * `AUTOSAVE_DELAY` after typing stops. The first write after hydration is
 * skipped so simply opening a document never marks it as edited.
 */
export const useEditorDocument = (id: string, loaded?: DocumentContent) => {
	const setContent = useSetAtom(contentAtom);
	const setSaveState = useSetAtom(saveStateAtom);
	const content = useAtomValue(contentAtom);
	const lastSaved = useRef<string | null>(null);

	const { mutate } = useMutation({
		mutationFn: (next: DocumentContent) =>
			rpc.documents.update({ id, content: next }),
		onMutate: () => setSaveState("saving"),
		onSuccess: () => setSaveState("saved"),
		onError: () => setSaveState("error"),
	});

	useEffect(() => {
		if (!loaded) return;

		setContent(loaded);
		lastSaved.current = JSON.stringify(loaded);
		setSaveState("idle");

		return () => {
			setContent(null);
			lastSaved.current = null;
		};
	}, [loaded, setContent, setSaveState]);

	useEffect(() => {
		if (!content) return;

		const serialized = JSON.stringify(content);

		if (lastSaved.current === null || serialized === lastSaved.current) return;

		setSaveState("dirty");

		const timeout = setTimeout(() => {
			lastSaved.current = serialized;
			mutate(content);
		}, AUTOSAVE_DELAY);

		return () => clearTimeout(timeout);
	}, [content, mutate, setSaveState]);
};
