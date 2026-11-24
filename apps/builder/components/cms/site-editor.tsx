"use client";

import { LOCALE_LABELS, LOCALES } from "@resume/i18n";
import {
	emptySocial,
	PORTFOLIO_SECTIONS,
	type PortfolioSection,
	type SiteSettings,
} from "@resume/schemas";
import { Button } from "@resume/ui/button";
import { Card, CardContent } from "@resume/ui/card";
import { Input } from "@resume/ui/input";
import { Label } from "@resume/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@resume/ui/select";
import { Separator } from "@resume/ui/separator";
import { Switch } from "@resume/ui/switch";
import { move } from "@resume/utils";
import { Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { rpc } from "#rpc";
import { TextField } from "~/components/editor/field";
import { SortableList, SortableRow } from "~/components/editor/sortable-list";
import type { PublishableCv } from "~/data/routes/site.router";

/** Empty means "whatever the default language publishes" — never a real id. */
const INHERIT = "inherit";

const SECTION_LABELS: Record<PortfolioSection, string> = {
	about: "About",
	experience: "Experience",
	skills: "Skills",
	background: "Background",
	projects: "Projects",
};

const Group = ({
	title,
	description,
	children,
}: {
	title: string;
	description: string;
	children: React.ReactNode;
}) => (
	<Card>
		<CardContent className="grid gap-5">
			<div>
				<h2 className="font-medium">{title}</h2>
				<p className="text-muted-foreground text-sm">{description}</p>
			</div>
			<Separator />
			{children}
		</CardContent>
	</Card>
);

export const SiteEditor = ({
	settings,
	publishable,
}: {
	settings: SiteSettings;
	publishable: PublishableCv[];
}) => {
	const [site, setSite] = useState(settings);
	const [saving, startSaving] = useTransition();
	const [dirty, setDirty] = useState(false);

	const edit = (next: Partial<SiteSettings>) => {
		setSite((current) => ({ ...current, ...next }));
		setDirty(true);
	};

	const save = () =>
		startSaving(async () => {
			try {
				const saved = await rpc.site.save(site);

				setSite(saved);
				setDirty(false);
				toast.success("Saved — the site is updating");
			} catch {
				toast.error("Could not save");
			}
		});

	const setSection = (
		id: PortfolioSection,
		next: { visible?: boolean; inNav?: boolean },
	) =>
		edit({
			sections: site.sections.map((section) =>
				section.id === id ? { ...section, ...next } : section,
			),
		});

	return (
		<div className="grid gap-5 pb-24">
			<Group
				title="Published CV"
				description="The document each language shows on the page and hands out as a PDF. Edit it under Documents; the site follows."
			>
				<div className="grid gap-4 sm:grid-cols-2">
					{LOCALES.map((locale) => (
						<div key={locale} className="grid gap-1.5">
							<Label>{LOCALE_LABELS[locale].name}</Label>
							<Select
								value={site.publishedCv[locale] || INHERIT}
								onValueChange={(value) =>
									edit({
										publishedCv: {
											...site.publishedCv,
											[locale]: value === INHERIT ? "" : value,
										},
									})
								}
							>
								<SelectTrigger className="w-full">
									<SelectValue placeholder="Nothing published" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value={INHERIT}>
										{locale === "en"
											? "Nothing published"
											: `Same as ${LOCALE_LABELS.en.name}`}
									</SelectItem>
									{publishable.map((cv) => (
										<SelectItem key={cv.id} value={cv.id}>
											{cv.title}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
					))}
				</div>

				{publishable.length === 0 && (
					<p className="text-muted-foreground text-sm">
						No CVs yet — write one under Documents and it shows up here.
					</p>
				)}
			</Group>

			<Group
				title="Sections"
				description="Drag to reorder the page. Hidden sections disappear entirely; a section can also be shown without a link in the header."
			>
				<SortableList
					items={site.sections}
					onMove={(from, to) =>
						edit({ sections: move(site.sections, from, to) })
					}
				>
					{(section) => (
						<SortableRow key={section.id} id={section.id}>
							{(handle) => (
								<div className="flex items-center gap-3 rounded-lg border p-3">
									{handle}

									<span className="flex-1 font-medium text-sm">
										{SECTION_LABELS[section.id]}
									</span>

									<Label
										htmlFor={`visible-${section.id}`}
										className="text-muted-foreground text-xs"
									>
										Visible
									</Label>
									<Switch
										id={`visible-${section.id}`}
										checked={section.visible}
										onCheckedChange={(visible) =>
											setSection(section.id, { visible })
										}
									/>

									<Label
										htmlFor={`nav-${section.id}`}
										className="text-muted-foreground text-xs"
									>
										In nav
									</Label>
									<Switch
										id={`nav-${section.id}`}
										checked={section.inNav}
										disabled={!section.visible}
										onCheckedChange={(inNav) =>
											setSection(section.id, { inNav })
										}
									/>
								</div>
							)}
						</SortableRow>
					)}
				</SortableList>

				{site.sections.length !== PORTFOLIO_SECTIONS.length && (
					<p className="text-muted-foreground text-xs">
						New sections are appended automatically.
					</p>
				)}
			</Group>

			<Group
				title="Links"
				description="The social links in the footer. These are the site's — the CV keeps its own list."
			>
				<SortableList
					items={site.socials}
					onMove={(from, to) => edit({ socials: move(site.socials, from, to) })}
				>
					{(social, index) => (
						<SortableRow key={social.id} id={social.id}>
							{(handle) => (
								<div className="flex items-end gap-2 rounded-lg border p-3">
									<div className="pb-1.5">{handle}</div>

									<Input
										className="w-40"
										placeholder="GitHub"
										value={social.label}
										onChange={(event) =>
											edit({
												socials: site.socials.map((item, i) =>
													i === index
														? { ...item, label: event.target.value }
														: item,
												),
											})
										}
									/>

									<Input
										className="flex-1"
										placeholder="https://github.com/…"
										value={social.url}
										onChange={(event) =>
											edit({
												socials: site.socials.map((item, i) =>
													i === index
														? { ...item, url: event.target.value }
														: item,
												),
											})
										}
									/>

									<Button
										variant="ghost"
										size="icon"
										aria-label={`Remove ${social.label || "link"}`}
										onClick={() =>
											edit({
												socials: site.socials.filter((_, i) => i !== index),
											})
										}
									>
										<Trash2 className="size-4" />
									</Button>
								</div>
							)}
						</SortableRow>
					)}
				</SortableList>

				<Button
					variant="outline"
					className="justify-self-start"
					onClick={() => edit({ socials: [...site.socials, emptySocial()] })}
				>
					Add link
				</Button>
			</Group>

			<Group
				title="Details"
				description="The small things the page reads off settings rather than off the CV."
			>
				<div className="flex items-center justify-between gap-4 rounded-lg border p-3">
					<Label htmlFor="available" className="grid cursor-pointer gap-0.5">
						<span className="font-medium text-sm">Available for work</span>
						<span className="font-normal text-muted-foreground text-xs">
							Shows the pulsing dot and the availability line in the hero.
						</span>
					</Label>
					<Switch
						id="available"
						checked={site.available}
						onCheckedChange={(available) => edit({ available })}
					/>
				</div>

				<TextField
					label="Contact email"
					placeholder="Leave empty to use the CV's"
					value={site.contactEmail}
					onChange={(event) => edit({ contactEmail: event.target.value })}
				/>

				<TextField
					label="Social preview image"
					placeholder="https://…"
					value={site.ogImageUrl}
					onChange={(event) => edit({ ogImageUrl: event.target.value })}
				/>
			</Group>

			{/* Floating rather than inline: the form is long enough that an
			    end-of-page button would be a scroll away from most edits. */}
			<div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/90 backdrop-blur-sm">
				<div className="mx-auto flex w-full max-w-5xl items-center justify-end gap-3 px-6 py-3">
					<p className="mr-auto text-muted-foreground text-sm">
						{dirty ? "Unsaved changes" : "Everything saved"}
					</p>
					<Button onClick={save} disabled={saving || !dirty}>
						{saving ? "Saving…" : "Save"}
					</Button>
				</div>
			</div>
		</div>
	);
};
