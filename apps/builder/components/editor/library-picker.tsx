"use client";

import type { Locale } from "@resume/i18n";
import {
	type LibraryKind,
	libraryLabel,
	pickEducation,
	pickExperience,
	pickHobby,
	pickLanguage,
	pickLink,
	pickReference,
	pickSkillGroup,
	type ResumeContent,
} from "@resume/schemas";
import { Button } from "@resume/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@resume/ui/dialog";
import { Skeleton } from "@resume/ui/skeleton";
import { cn } from "@resume/utils";
import { useQuery } from "@tanstack/react-query";
import { Check, Library } from "lucide-react";
import { useState } from "react";
import { rpc } from "#rpc";
import type { StoredLibraryEntry } from "~/data/routes/library.router";
import { LIBRARY_QUERY_KEY } from "~/lib/constants";

/** The resume list each kind is picked into, and how an entry becomes a row in it. */
type Picked = {
	experience: ResumeContent["experience"];
	education: ResumeContent["education"];
	skills: ResumeContent["skills"];
	languages: ResumeContent["languages"];
	hobbies: ResumeContent["hobbies"];
	links: ResumeContent["links"];
	references: ResumeContent["references"];
};

const toItem = (entry: StoredLibraryEntry, locale: Locale) => {
	const { content, id } = entry;

	switch (content.kind) {
		case "experience":
			return pickExperience(id, content.value, locale);
		case "education":
			return pickEducation(id, content.value, locale);
		case "skill":
			return pickSkillGroup(id, content.value, locale);
		case "language":
			return pickLanguage(id, content.value, locale);
		case "hobby":
			return pickHobby(id, content.value, locale);
		case "link":
			return pickLink(id, content.value);
		case "reference":
			return pickReference(id, content.value, locale);
	}
};

const TITLES: Record<LibraryKind, string> = {
	experience: "Pick roles",
	education: "Pick education",
	skill: "Pick skill groups",
	language: "Pick languages",
	hobby: "Pick hobbies",
	link: "Pick links",
	reference: "Pick references",
};

/**
 * Picks entries out of the career library and into the document being edited.
 *
 * What lands in the document is a copy in the document's language, not a live
 * reference — so tailoring a CV for one application can't rewrite every other
 * one. `alreadyPicked` is only a hint in the list; adding the same entry twice
 * is allowed, because a split role sometimes wants to be two rows.
 */
export const LibraryPicker = <K extends keyof Picked>({
	kind,
	locale,
	alreadyPicked,
	onPick,
}: {
	kind: LibraryKind;
	locale: Locale;
	alreadyPicked: readonly string[];
	onPick: (items: Picked[K]) => void;
}) => {
	const [open, setOpen] = useState(false);
	const [selected, setSelected] = useState<string[]>([]);

	const { data: entries, isPending } = useQuery({
		queryKey: [LIBRARY_QUERY_KEY, kind],
		queryFn: () => rpc.library.list({ kind }),
		// Only fetched once the dialog is actually opened — six pickers on a page
		// shouldn't be six requests nobody asked for.
		enabled: open,
	});

	const toggle = (id: string) =>
		setSelected((current) =>
			current.includes(id)
				? current.filter((item) => item !== id)
				: [...current, id],
		);

	const confirm = () => {
		const chosen = (entries ?? []).filter((entry) =>
			selected.includes(entry.id),
		);

		onPick(chosen.map((entry) => toItem(entry, locale)) as Picked[K]);
		setSelected([]);
		setOpen(false);
	};

	return (
		<Dialog
			open={open}
			onOpenChange={(next) => {
				setOpen(next);
				if (!next) setSelected([]);
			}}
		>
			<DialogTrigger asChild>
				<Button type="button" size="sm" variant="ghost">
					<Library className="size-4" />
					Library
				</Button>
			</DialogTrigger>

			<DialogContent className="max-h-[80svh] overflow-y-auto sm:max-w-lg">
				<DialogHeader>
					<DialogTitle>{TITLES[kind]}</DialogTitle>
					<DialogDescription>
						Copied into this CV in {locale === "no" ? "Norwegian" : "English"} —
						editing them here won't change the library.
					</DialogDescription>
				</DialogHeader>

				{isPending && (
					<div className="grid gap-2">
						{[0, 1, 2].map((key) => (
							<Skeleton key={key} className="h-12" />
						))}
					</div>
				)}

				{entries?.length === 0 && (
					<p className="rounded-lg border border-dashed p-6 text-center text-muted-foreground text-sm">
						The library has no {kind} entries yet. Add them under Library and
						they'll be here for every CV.
					</p>
				)}

				<div className="grid gap-2">
					{entries?.map((entry) => {
						const checked = selected.includes(entry.id);

						return (
							<button
								key={entry.id}
								type="button"
								onClick={() => toggle(entry.id)}
								className={cn(
									"flex items-center gap-3 rounded-lg border p-3 text-left text-sm transition-colors hover:bg-accent",
									checked && "border-foreground bg-accent",
								)}
							>
								<span
									className={cn(
										"flex size-4 shrink-0 items-center justify-center rounded border",
										checked && "border-foreground bg-foreground",
									)}
								>
									{checked && (
										<Check className="size-3 text-background" strokeWidth={3} />
									)}
								</span>

								<span className="min-w-0 flex-1 truncate">
									{libraryLabel(entry.content, locale) || "Untitled entry"}
								</span>

								{alreadyPicked.includes(entry.id) && (
									<span className="shrink-0 text-muted-foreground text-xs">
										already in
									</span>
								)}
							</button>
						);
					})}
				</div>

				<DialogFooter>
					<Button
						type="button"
						disabled={selected.length === 0}
						onClick={confirm}
					>
						Add {selected.length || ""}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
};
