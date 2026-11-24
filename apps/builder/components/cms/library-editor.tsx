"use client";

import {
	defaultLocale,
	LOCALE_LABELS,
	LOCALES,
	type Locale,
} from "@resume/i18n";
import {
	LIBRARY_KINDS,
	type LibraryContent,
	type LibraryKind,
	type Localized,
	libraryLabel,
} from "@resume/schemas";
import { Button } from "@resume/ui/button";
import { Card, CardContent } from "@resume/ui/card";
import { Input } from "@resume/ui/input";
import { Label } from "@resume/ui/label";
import { Switch } from "@resume/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@resume/ui/tabs";
import { Textarea } from "@resume/ui/textarea";
import { move } from "@resume/utils";
import { Plus, Trash2 } from "lucide-react";
import { useId, useState, useTransition } from "react";
import { toast } from "sonner";
import { rpc } from "#rpc";
import { TextField } from "~/components/editor/field";
import { SortableList, SortableRow } from "~/components/editor/sortable-list";
import type { StoredLibraryEntry } from "~/data/routes/library.router";
import { useAutosave } from "~/hooks/useAutosave";

const KIND_LABELS: Record<LibraryKind, string> = {
	experience: "Experience",
	education: "Education",
	skill: "Skills",
	language: "Languages",
	hobby: "Hobbies",
	link: "Links",
	reference: "References",
};

const SAVE_LABELS: Record<string, string> = {
	dirty: "Unsaved",
	saving: "Saving…",
	saved: "Saved",
	error: "Could not save",
};

/* -------------------------------------------------------------------------- */
/*                                   Fields                                   */
/* -------------------------------------------------------------------------- */

/** One field, written once per language, side by side. */
const LocalizedField = ({
	label,
	value,
	long,
	onChange,
}: {
	label: string;
	value: Localized;
	long?: boolean;
	onChange: (next: Localized) => void;
}) => {
	const id = useId();
	const Control = long ? Textarea : Input;

	return (
		<div className="grid gap-1.5">
			<Label htmlFor={`${id}-${defaultLocale}`}>{label}</Label>

			<div className="grid gap-2 sm:grid-cols-2">
				{LOCALES.map((locale) => (
					<div key={locale} className="grid gap-1">
						<span className="font-mono text-[0.625rem] text-muted-foreground uppercase tracking-[0.1em]">
							{LOCALE_LABELS[locale].short}
						</span>
						<Control
							id={`${id}-${locale}`}
							rows={long ? 3 : undefined}
							value={value[locale]}
							onChange={(event: { target: { value: string } }) =>
								onChange({ ...value, [locale]: event.target.value })
							}
						/>
					</div>
				))}
			</div>
		</div>
	);
};

/** A bullet list per language — the one place the two sides can diverge in length. */
const LocalizedBullets = ({
	value,
	onChange,
}: {
	value: Record<Locale, string[]>;
	onChange: (next: Record<Locale, string[]>) => void;
}) => (
	<div className="grid gap-4 sm:grid-cols-2">
		{LOCALES.map((locale) => (
			<div key={locale} className="grid gap-2">
				<span className="font-mono text-[0.625rem] text-muted-foreground uppercase tracking-[0.1em]">
					{LOCALE_LABELS[locale].short} highlights
				</span>

				{value[locale].map((bullet, index) => (
					// Indices are the identity here: these are strings in a list, and
					// a bullet's text is exactly what is being edited.
					<div key={index} className="flex items-start gap-2">
						<Textarea
							rows={2}
							value={bullet}
							placeholder="What you did, and what came of it"
							onChange={(event) =>
								onChange({
									...value,
									[locale]: value[locale].map((item, i) =>
										i === index ? event.target.value : item,
									),
								})
							}
						/>
						<Button
							type="button"
							size="icon"
							variant="ghost"
							className="size-8 shrink-0 text-muted-foreground hover:text-destructive"
							aria-label="Remove highlight"
							onClick={() =>
								onChange({
									...value,
									[locale]: value[locale].filter((_, i) => i !== index),
								})
							}
						>
							<Trash2 className="size-4" />
						</Button>
					</div>
				))}

				<Button
					type="button"
					size="sm"
					variant="ghost"
					className="justify-self-start"
					onClick={() =>
						onChange({ ...value, [locale]: [...value[locale], ""] })
					}
				>
					<Plus className="size-4" />
					Add highlight
				</Button>
			</div>
		))}
	</div>
);

/* -------------------------------------------------------------------------- */
/*                                    Entry                                   */
/* -------------------------------------------------------------------------- */

const EntryFields = ({
	entry,
	onChange,
}: {
	entry: LibraryContent;
	onChange: (next: LibraryContent) => void;
}) => {
	const fieldId = useId();

	// Narrowed per branch so each `value` keeps the shape its kind declares.
	switch (entry.kind) {
		case "experience": {
			const { value } = entry;
			const set = (next: Partial<typeof value>) =>
				onChange({ kind: "experience", value: { ...value, ...next } });

			return (
				<>
					<LocalizedField
						label="Role"
						value={value.role}
						onChange={(role) => set({ role })}
					/>
					<div className="grid gap-4 sm:grid-cols-2">
						<TextField
							label="Company"
							value={value.company}
							onChange={(event) => set({ company: event.target.value })}
						/>
						<div className="grid grid-cols-2 gap-3">
							<TextField
								label="From"
								type="month"
								value={value.startDate}
								onChange={(event) => set({ startDate: event.target.value })}
							/>
							<TextField
								label="To"
								type="month"
								disabled={value.current}
								value={value.endDate}
								onChange={(event) => set({ endDate: event.target.value })}
							/>
						</div>
					</div>
					<LocalizedField
						label="Location"
						value={value.location}
						onChange={(location) => set({ location })}
					/>
					<div className="flex items-center gap-2">
						<Switch
							id={`${fieldId}-current`}
							checked={value.current}
							onCheckedChange={(current) => set({ current })}
						/>
						<Label htmlFor={`${fieldId}-current`}>I work here now</Label>
					</div>
					<LocalizedBullets
						value={value.bullets}
						onChange={(bullets) => set({ bullets })}
					/>
				</>
			);
		}

		case "education": {
			const { value } = entry;
			const set = (next: Partial<typeof value>) =>
				onChange({ kind: "education", value: { ...value, ...next } });

			return (
				<>
					<LocalizedField
						label="Degree"
						value={value.degree}
						onChange={(degree) => set({ degree })}
					/>
					<div className="grid gap-4 sm:grid-cols-2">
						<TextField
							label="School"
							value={value.school}
							onChange={(event) => set({ school: event.target.value })}
						/>
						<div className="grid grid-cols-2 gap-3">
							<TextField
								label="From"
								type="month"
								value={value.startDate}
								onChange={(event) => set({ startDate: event.target.value })}
							/>
							<TextField
								label="To"
								type="month"
								disabled={value.current}
								value={value.endDate}
								onChange={(event) => set({ endDate: event.target.value })}
							/>
						</div>
					</div>
					<LocalizedField
						label="Location"
						value={value.location}
						onChange={(location) => set({ location })}
					/>
					<LocalizedField
						label="Notes"
						long
						value={value.description}
						onChange={(description) => set({ description })}
					/>
				</>
			);
		}

		case "skill": {
			const { value } = entry;
			const set = (next: Partial<typeof value>) =>
				onChange({ kind: "skill", value: { ...value, ...next } });

			return (
				<>
					<LocalizedField
						label="Group"
						value={value.name}
						onChange={(name) => set({ name })}
					/>
					<TextField
						label="Skills"
						hint={
							<span className="text-muted-foreground text-xs">
								Comma separated — the tools are the same in either language
							</span>
						}
						placeholder="React, TypeScript, CSS"
						value={value.items.join(", ")}
						onChange={(event) =>
							set({
								items: event.target.value
									.split(",")
									.map((item) => item.trim())
									.filter(Boolean),
							})
						}
					/>
				</>
			);
		}

		case "hobby": {
			const { value } = entry;

			return (
				<LocalizedField
					label="Hobby"
					value={value.name}
					onChange={(name) => onChange({ kind: "hobby", value: { name } })}
				/>
			);
		}

		case "language": {
			const { value } = entry;
			const set = (next: Partial<typeof value>) =>
				onChange({ kind: "language", value: { ...value, ...next } });

			return (
				<>
					<LocalizedField
						label="Language"
						value={value.name}
						onChange={(name) => set({ name })}
					/>
					<LocalizedField
						label="Level"
						value={value.level}
						onChange={(level) => set({ level })}
					/>
				</>
			);
		}

		case "link": {
			const { value } = entry;
			const set = (next: Partial<typeof value>) =>
				onChange({ kind: "link", value: { ...value, ...next } });

			return (
				<div className="grid gap-4 sm:grid-cols-2">
					<TextField
						label="Label"
						placeholder="GitHub"
						value={value.label}
						onChange={(event) => set({ label: event.target.value })}
					/>
					<TextField
						label="URL"
						placeholder="github.com/…"
						value={value.url}
						onChange={(event) => set({ url: event.target.value })}
					/>
				</div>
			);
		}

		case "reference": {
			const { value } = entry;
			const set = (next: Partial<typeof value>) =>
				onChange({ kind: "reference", value: { ...value, ...next } });

			return (
				<>
					<div className="grid gap-4 sm:grid-cols-2">
						<TextField
							label="Name"
							value={value.name}
							onChange={(event) => set({ name: event.target.value })}
						/>
						<TextField
							label="Company"
							value={value.company}
							onChange={(event) => set({ company: event.target.value })}
						/>
					</div>
					<LocalizedField
						label="Role"
						value={value.role}
						onChange={(role) => set({ role })}
					/>
					<div className="grid gap-4 sm:grid-cols-2">
						<TextField
							label="Email"
							value={value.email}
							onChange={(event) => set({ email: event.target.value })}
						/>
						<TextField
							label="Phone"
							value={value.phone}
							onChange={(event) => set({ phone: event.target.value })}
						/>
					</div>
				</>
			);
		}
	}
};

const EntryCard = ({
	entry,
	handle,
	onSaved,
	onRemoved,
}: {
	entry: StoredLibraryEntry;
	handle: React.ReactNode;
	onSaved: (content: LibraryContent) => void;
	onRemoved: () => void;
}) => {
	const [content, setContent] = useState(entry.content);
	const [removing, startRemoving] = useTransition();

	// What was saved goes back into the list above, not just the database: the
	// tab this card sits in unmounts when you switch away, and it remounts from
	// that list.
	const saveState = useAutosave(content, async (next: LibraryContent) => {
		await rpc.library.update({ id: entry.id, content: next });
		onSaved(next);
	});

	const remove = () =>
		startRemoving(async () => {
			try {
				await rpc.library.remove({ id: entry.id });
				onRemoved();
			} catch {
				toast.error("Could not remove the entry");
			}
		});

	return (
		<Card>
			<CardContent className="grid gap-5">
				<div className="flex items-center gap-3">
					{handle}

					<span className="flex-1 truncate font-medium text-sm">
						{libraryLabel(content, defaultLocale) || "Untitled entry"}
					</span>

					{saveState !== "idle" && (
						<span className="text-muted-foreground text-xs">
							{SAVE_LABELS[saveState]}
						</span>
					)}

					<Button
						variant="ghost"
						size="icon"
						disabled={removing}
						aria-label="Remove entry"
						onClick={remove}
					>
						<Trash2 className="size-4" />
					</Button>
				</div>

				<EntryFields entry={content} onChange={setContent} />
			</CardContent>
		</Card>
	);
};

/* -------------------------------------------------------------------------- */
/*                                   Editor                                   */
/* -------------------------------------------------------------------------- */

const KindPanel = ({
	kind,
	rows,
	onRows,
}: {
	kind: LibraryKind;
	rows: StoredLibraryEntry[];
	onRows: (
		update: (current: StoredLibraryEntry[]) => StoredLibraryEntry[],
	) => void;
}) => {
	const [creating, startCreating] = useTransition();

	const add = () =>
		startCreating(async () => {
			try {
				// Appended from what `create` returns rather than re-fetched: the
				// list is client state, so a server refresh would hand down props
				// nothing is listening to any more.
				const entry = await rpc.library.create({ kind });

				onRows((current) => [...current, entry]);
			} catch {
				toast.error("Could not add an entry");
			}
		});

	const reorder = async (from: number, to: number) => {
		const previous = rows;
		const next = move(rows, from, to);

		onRows(() => next);

		try {
			await rpc.library.reorder({ ids: next.map((row) => row.id) });
		} catch {
			onRows(() => previous);
			toast.error("Could not save the order");
		}
	};

	return (
		<div className="grid gap-5 pt-2">
			<SortableList items={rows} onMove={reorder}>
				{(entry) => (
					<SortableRow key={entry.id} id={entry.id}>
						{(handle) => (
							<EntryCard
								entry={entry}
								handle={handle}
								onSaved={(content) =>
									onRows((current) =>
										current.map((row) =>
											row.id === entry.id ? { ...row, content } : row,
										),
									)
								}
								onRemoved={() =>
									onRows((current) =>
										current.filter((row) => row.id !== entry.id),
									)
								}
							/>
						)}
					</SortableRow>
				)}
			</SortableList>

			{rows.length === 0 && (
				<p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground text-sm">
					Nothing here yet. Add an entry and it's available to every CV.
				</p>
			)}

			<Button
				variant="outline"
				className="justify-self-start"
				disabled={creating}
				onClick={add}
			>
				<Plus className="size-4" />
				Add {KIND_LABELS[kind].toLowerCase()}
			</Button>
		</div>
	);
};

/**
 * Every kind's rows are held here, above the tabs, rather than in each panel.
 * Radix unmounts the inactive tab, so panel-local state would reset to the
 * server props every time you switched away and back — losing anything added
 * since the page loaded.
 */
export const LibraryEditor = ({
	entries,
}: {
	entries: StoredLibraryEntry[];
}) => {
	const [rows, setRows] = useState(entries);

	// Order only matters within a kind — every read filters by one — so a kind's
	// rows are replaced wholesale and the rest are left where they are. The
	// slicing happens inside the updater so a save that lands late can't write
	// back over a list that has moved on.
	const setKindRows = (
		kind: LibraryKind,
		update: (current: StoredLibraryEntry[]) => StoredLibraryEntry[],
	) =>
		setRows((current) => [
			...current.filter((row) => row.kind !== kind),
			...update(current.filter((row) => row.kind === kind)),
		]);

	return (
		<Tabs defaultValue={LIBRARY_KINDS[0]}>
			<TabsList>
				{LIBRARY_KINDS.map((kind) => (
					<TabsTrigger key={kind} value={kind}>
						{KIND_LABELS[kind]}
					</TabsTrigger>
				))}
			</TabsList>

			{LIBRARY_KINDS.map((kind) => (
				<TabsContent key={kind} value={kind}>
					<KindPanel
						kind={kind}
						rows={rows.filter((row) => row.kind === kind)}
						onRows={(update) => setKindRows(kind, update)}
					/>
				</TabsContent>
			))}
		</Tabs>
	);
};
