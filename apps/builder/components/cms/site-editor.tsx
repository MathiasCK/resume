"use client";

import { LOCALE_LABELS, LOCALES } from "@resume/i18n";
import type { SiteSettings } from "@resume/schemas";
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
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { rpc } from "#rpc";
import { TextField } from "~/components/editor/field";
import type { PublishableCv } from "~/data/routes/site.router";

/** Empty means "whatever the default language publishes" — never a real id. */
const INHERIT = "inherit";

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

	return (
		<div className="grid gap-5 pb-24">
			<Group
				title="Profile"
				description="Who the site is about. The page reads these — a CV written for one application never changes them."
			>
				<div className="grid gap-4 sm:grid-cols-2">
					<TextField
						label="First name"
						value={site.profile.firstName}
						onChange={(event) =>
							edit({
								profile: { ...site.profile, firstName: event.target.value },
							})
						}
					/>
					<TextField
						label="Last name"
						value={site.profile.lastName}
						onChange={(event) =>
							edit({
								profile: { ...site.profile, lastName: event.target.value },
							})
						}
					/>
				</div>

				<TextField
					label="Email"
					value={site.profile.email}
					onChange={(event) =>
						edit({ profile: { ...site.profile, email: event.target.value } })
					}
				/>

				<div className="grid gap-1.5">
					<Label>Location</Label>
					<div className="grid gap-2 sm:grid-cols-2">
						{LOCALES.map((locale) => (
							<div key={locale} className="grid gap-1">
								<span className="font-mono text-[0.625rem] text-muted-foreground uppercase tracking-[0.1em]">
									{LOCALE_LABELS[locale].short}
								</span>
								<Input
									value={site.profile.location[locale]}
									onChange={(event) =>
										edit({
											profile: {
												...site.profile,
												location: {
													...site.profile.location,
													[locale]: event.target.value,
												},
											},
										})
									}
								/>
							</div>
						))}
					</div>
				</div>
			</Group>

			<Group
				title="Downloadable CV"
				description="Which document the download button hands out, per language. The page itself is rendered from the Library — this is only the file people take away."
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

				<div className="flex items-center justify-between gap-4 rounded-lg border p-3">
					<Label htmlFor="show-hobbies" className="grid cursor-pointer gap-0.5">
						<span className="font-medium text-sm">Show hobbies</span>
						<span className="font-normal text-muted-foreground text-xs">
							Off by default. Hobbies in the Library stay available to CVs
							either way.
						</span>
					</Label>
					<Switch
						id="show-hobbies"
						checked={site.showHobbies}
						onCheckedChange={(showHobbies) => edit({ showHobbies })}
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
