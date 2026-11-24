"use client";

import { LOCALE_LABELS, LOCALES } from "@resume/i18n";
import type { Localized, ProjectContent } from "@resume/schemas";
import { Button } from "@resume/ui/button";
import { Card, CardContent } from "@resume/ui/card";
import { Input } from "@resume/ui/input";
import { Label } from "@resume/ui/label";
import { Switch } from "@resume/ui/switch";
import { Textarea } from "@resume/ui/textarea";
import { move } from "@resume/utils";
import { Plus, Trash2 } from "lucide-react";
import { useId, useState, useTransition } from "react";
import { toast } from "sonner";
import { rpc } from "#rpc";
import { TextField } from "~/components/editor/field";
import { SortableList, SortableRow } from "~/components/editor/sortable-list";
import type { StoredProject } from "~/data/routes/projects.router";
import { useAutosave } from "~/hooks/useAutosave";

const SAVE_LABELS: Record<string, string> = {
	dirty: "Unsaved",
	saving: "Saving…",
	saved: "Saved",
	error: "Could not save",
};

/** One field, once per language, side by side. */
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
			<Label htmlFor={`${id}-${LOCALES[0]}`}>{label}</Label>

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

const ProjectCard = ({
	project,
	handle,
	onSaved,
	onRemoved,
}: {
	project: StoredProject;
	handle: React.ReactNode;
	onSaved: (next: Partial<StoredProject>) => void;
	onRemoved: () => void;
}) => {
	const [content, setContent] = useState(project.content);
	const [live, setLive] = useState(project.live);
	const [removing, startRemoving] = useTransition();

	// Same contract as the document editor: type freely, the row is written
	// once you stop — and what was written goes back into the list above, so
	// the card and the list never disagree.
	const saveState = useAutosave(content, async (next: ProjectContent) => {
		await rpc.projects.update({ id: project.id, content: next });
		onSaved({ content: next });
	});

	const edit = (next: Partial<ProjectContent>) =>
		setContent((current) => ({ ...current, ...next }));

	const toggleLive = async (next: boolean) => {
		setLive(next);

		try {
			await rpc.projects.update({ id: project.id, live: next });
			onSaved({ live: next });
			toast.success(next ? "Project is live" : "Project hidden");
		} catch {
			setLive(!next);
			toast.error("Could not change visibility");
		}
	};

	const remove = () =>
		startRemoving(async () => {
			try {
				await rpc.projects.remove({ id: project.id });
				onRemoved();
			} catch {
				toast.error("Could not remove the project");
			}
		});

	return (
		<Card>
			<CardContent className="grid gap-5">
				<div className="flex items-center gap-3">
					{handle}

					<span className="flex-1 truncate font-medium text-sm">
						{content.title.en || "Untitled project"}
					</span>

					{saveState !== "idle" && (
						<span className="text-muted-foreground text-xs">
							{SAVE_LABELS[saveState]}
						</span>
					)}

					<Label
						htmlFor={`live-${project.id}`}
						className="text-muted-foreground text-xs"
					>
						Live
					</Label>
					<Switch
						id={`live-${project.id}`}
						checked={live}
						onCheckedChange={toggleLive}
					/>

					<Button
						variant="ghost"
						size="icon"
						disabled={removing}
						aria-label="Remove project"
						onClick={remove}
					>
						<Trash2 className="size-4" />
					</Button>
				</div>

				<LocalizedField
					label="Title"
					value={content.title}
					onChange={(title) => edit({ title })}
				/>

				<LocalizedField
					label="Blurb"
					long
					value={content.blurb}
					onChange={(blurb) => edit({ blurb })}
				/>

				<LocalizedField
					label="Your role"
					value={content.role}
					onChange={(role) => edit({ role })}
				/>

				<div className="grid gap-4 sm:grid-cols-2">
					<TextField
						label="Year"
						placeholder="2025"
						value={content.year}
						onChange={(event) => edit({ year: event.target.value })}
					/>
					<TextField
						label="Link"
						placeholder="https://…"
						value={content.url}
						onChange={(event) => edit({ url: event.target.value })}
					/>
				</div>

				<TextField
					label="Image URL"
					placeholder="https://…"
					value={content.imageUrl}
					onChange={(event) => edit({ imageUrl: event.target.value })}
				/>

				<TextField
					label="Stack"
					hint={
						<span className="text-muted-foreground text-xs">
							Comma separated
						</span>
					}
					placeholder="Next.js, Bun, Shopify"
					value={content.stack.join(", ")}
					onChange={(event) =>
						edit({
							stack: event.target.value
								.split(",")
								.map((item) => item.trim())
								.filter(Boolean),
						})
					}
				/>
			</CardContent>
		</Card>
	);
};

export const ProjectsEditor = ({ projects }: { projects: StoredProject[] }) => {
	const [rows, setRows] = useState(projects);
	const [creating, startCreating] = useTransition();

	// Appended from what `create` returns rather than re-fetched: this list is
	// local state seeded from props, so a server refresh would hand down a new
	// `projects` that `useState` has already stopped listening to.
	const add = () =>
		startCreating(async () => {
			try {
				const created = await rpc.projects.create();

				setRows((current) => [...current, created]);
			} catch {
				toast.error("Could not add a project");
			}
		});

	const reorder = async (from: number, to: number) => {
		const previous = rows;
		const next = move(rows, from, to);

		setRows(next);

		try {
			await rpc.projects.reorder({ ids: next.map((row) => row.id) });
		} catch {
			setRows(previous);
			toast.error("Could not save the order");
		}
	};

	return (
		<div className="grid gap-5">
			<SortableList items={rows} onMove={reorder}>
				{(project) => (
					<SortableRow key={project.id} id={project.id}>
						{(handle) => (
							<ProjectCard
								project={project}
								handle={handle}
								onSaved={(next) =>
									setRows((current) =>
										current.map((row) =>
											row.id === project.id ? { ...row, ...next } : row,
										),
									)
								}
								onRemoved={() =>
									setRows((current) =>
										current.filter((row) => row.id !== project.id),
									)
								}
							/>
						)}
					</SortableRow>
				)}
			</SortableList>

			{rows.length === 0 && (
				<p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground text-sm">
					No projects yet. Add one, fill it in, then flip it live — the Projects
					section only appears on the site once something is live and the
					section is switched on under Site.
				</p>
			)}

			<Button
				variant="outline"
				className="justify-self-start"
				disabled={creating}
				onClick={add}
			>
				<Plus className="size-4" />
				Add project
			</Button>
		</div>
	);
};
