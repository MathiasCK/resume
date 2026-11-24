"use client";

import { LOCALE_LABELS, LOCALES, type Locale } from "@resume/i18n";
import {
	emptyEducation,
	emptyExperience,
	emptyHobby,
	emptyLanguage,
	emptyLink,
	emptyReference,
	emptySkillGroup,
	type LibraryKind,
	type ResumeContent,
	type ResumeSection,
	SECTION_LABELS,
} from "@resume/schemas";
import { Button } from "@resume/ui/button";
import {
	Card,
	CardAction,
	CardContent,
	CardHeader,
	CardTitle,
} from "@resume/ui/card";
import { Label } from "@resume/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@resume/ui/select";
import { Switch } from "@resume/ui/switch";
import { Textarea } from "@resume/ui/textarea";
import { cn, move } from "@resume/utils";
import { ChevronDown, ChevronUp, Library, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import type { PropsWithChildren, ReactNode } from "react";
import { AccentPicker } from "~/components/editor/accent-picker";
import { AiButton } from "~/components/editor/ai-button";
import {
	MonthField,
	TextAreaField,
	TextField,
} from "~/components/editor/field";
import { LibraryPicker } from "~/components/editor/library-picker";
import { PhotoPicker } from "~/components/editor/photo-picker";
import { SortableList, SortableRow } from "~/components/editor/sortable-list";
import { useResumeEditor } from "~/hooks/useEditor";

/**
 * An entry picked out of the library is shown, not edited: it belongs to the
 * library, and this is one of possibly several CVs quoting it. A disabled
 * `fieldset` is what enforces that — it covers every input nested inside it,
 * including ones added later, so there is no per-field flag to forget.
 *
 * Removing it stays available: dropping a role from one CV says nothing about
 * the library. The button sits outside the fieldset so it stays live.
 */
const EntryCard = ({
	id,
	sourceId,
	onRemove,
	children,
}: PropsWithChildren<{
	id: string;
	sourceId?: string;
	onRemove: () => void;
}>) => (
	<SortableRow id={id}>
		{(handle) => (
			<div
				className={cn(
					"rounded-lg border p-3",
					sourceId ? "bg-muted/40" : "bg-card",
				)}
			>
				<div className="mb-2 flex items-center gap-2">
					{handle}

					{sourceId && (
						<span className="flex items-center gap-1.5 text-muted-foreground text-xs">
							<Library className="size-3.5" />
							From the Library
							<Link
								href="/library"
								className="underline underline-offset-2 hover:text-foreground"
							>
								edit there
							</Link>
						</span>
					)}

					<Button
						type="button"
						size="icon"
						variant="ghost"
						className="ml-auto size-7 text-muted-foreground hover:text-destructive"
						onClick={onRemove}
						aria-label="Remove entry"
					>
						<Trash2 className="size-4" />
					</Button>
				</div>

				{sourceId ? (
					<fieldset disabled className="grid gap-3 opacity-75">
						{children}
					</fieldset>
				) : (
					<div className="grid gap-3">{children}</div>
				)}
			</div>
		)}
	</SortableRow>
);

const SectionCard = ({
	section,
	onAdd,
	onMove,
	library,
	children,
}: PropsWithChildren<{
	section: ResumeSection;
	onAdd?: () => void;
	onMove: (section: ResumeSection, delta: number) => void;
	/** Sections assembled from the career library get a picker beside Add. */
	library?: ReactNode;
}>) => (
	<Card>
		<CardHeader>
			<CardTitle className="text-base">{SECTION_LABELS[section]}</CardTitle>
			<CardAction className="flex items-center gap-1">
				<Button
					type="button"
					size="icon"
					variant="ghost"
					className="size-7"
					onClick={() => onMove(section, -1)}
					aria-label={`Move ${SECTION_LABELS[section]} up`}
				>
					<ChevronUp className="size-4" />
				</Button>
				<Button
					type="button"
					size="icon"
					variant="ghost"
					className="size-7"
					onClick={() => onMove(section, 1)}
					aria-label={`Move ${SECTION_LABELS[section]} down`}
				>
					<ChevronDown className="size-4" />
				</Button>
				{library}
				{onAdd && (
					<Button type="button" size="sm" variant="outline" onClick={onAdd}>
						<Plus className="size-4" />
						Add
					</Button>
				)}
			</CardAction>
		</CardHeader>
		<CardContent className="grid gap-3">{children}</CardContent>
	</Card>
);

export const ResumeEditor = () => {
	const {
		content,
		patch,
		addItem,
		addItems,
		updateItem,
		removeItem,
		moveItem,
	} = useResumeEditor();

	if (!content) return null;

	const { profile, sectionOrder, locale } = content;

	/**
	 * The picker for one section, pre-wired. `alreadyPicked` is read off the
	 * document, so an entry that is already in this CV says so in the list.
	 */
	const picker = <
		K extends
			| "experience"
			| "education"
			| "skills"
			| "languages"
			| "hobbies"
			| "links"
			| "references",
	>(
		kind: LibraryKind,
		key: K,
	) => (
		<LibraryPicker
			kind={kind}
			locale={locale}
			alreadyPicked={content[key].map((item) => item.sourceId).filter(Boolean)}
			onPick={(items) => addItems(key, items as ResumeContent[K][number][])}
		/>
	);

	const moveSection = (section: ResumeSection, delta: number) => {
		const from = sectionOrder.indexOf(section);
		const to = from + delta;

		if (to < 0 || to >= sectionOrder.length) return;

		patch({ sectionOrder: move(sectionOrder, from, to) });
	};

	const sections: Record<ResumeSection, ReactNode> = {
		experience: (
			<SectionCard
				section="experience"
				library={picker("experience", "experience")}
				onAdd={() => addItem("experience", emptyExperience())}
				onMove={moveSection}
			>
				<SortableList
					items={content.experience}
					onMove={(from, to) => moveItem("experience", from, to)}
				>
					{(entry) => (
						<EntryCard
							key={entry.id}
							id={entry.id}
							sourceId={entry.sourceId}
							onRemove={() => removeItem("experience", entry.id)}
						>
							<div className="grid gap-3 sm:grid-cols-2">
								<TextField
									label="Role"
									value={entry.role}
									onChange={(event) =>
										updateItem("experience", entry.id, {
											role: event.target.value,
										})
									}
								/>
								<TextField
									label="Company"
									value={entry.company}
									onChange={(event) =>
										updateItem("experience", entry.id, {
											company: event.target.value,
										})
									}
								/>
								<TextField
									label="Location"
									value={entry.location}
									onChange={(event) =>
										updateItem("experience", entry.id, {
											location: event.target.value,
										})
									}
								/>
								<div className="flex items-end gap-3">
									<MonthField
										label="From"
										className="flex-1"
										value={entry.startDate}
										onChange={(event) =>
											updateItem("experience", entry.id, {
												startDate: event.target.value,
											})
										}
									/>
									<MonthField
										label="To"
										className="flex-1"
										disabled={entry.current}
										value={entry.endDate}
										onChange={(event) =>
											updateItem("experience", entry.id, {
												endDate: event.target.value,
											})
										}
									/>
								</div>
							</div>

							<div className="flex items-center gap-2">
								<Switch
									id={`current-${entry.id}`}
									checked={entry.current}
									onCheckedChange={(current) =>
										updateItem("experience", entry.id, { current })
									}
								/>
								<Label htmlFor={`current-${entry.id}`}>I work here now</Label>
							</div>

							<div className="grid gap-2">
								<Label>Highlights</Label>
								{entry.bullets.map((bullet, index) => (
									<div key={index} className="grid gap-1">
										<div className="flex items-start gap-2">
											<Textarea
												className="flex-1"
												rows={2}
												value={bullet}
												placeholder="What you did, and what came of it"
												onChange={(event) =>
													updateItem("experience", entry.id, {
														bullets: entry.bullets.map((item, i) =>
															i === index ? event.target.value : item,
														),
													})
												}
											/>
											<Button
												type="button"
												size="icon"
												variant="ghost"
												className="size-8 text-muted-foreground hover:text-destructive"
												aria-label="Remove highlight"
												onClick={() =>
													updateItem("experience", entry.id, {
														bullets: entry.bullets.filter(
															(_, i) => i !== index,
														),
													})
												}
											>
												<Trash2 className="size-4" />
											</Button>
										</div>
										<div className="flex justify-end">
											<AiButton
												value={bullet}
												mode="bullet"
												onRewrite={(text) =>
													updateItem("experience", entry.id, {
														bullets: entry.bullets.map((item, i) =>
															i === index ? text : item,
														),
													})
												}
											/>
										</div>
									</div>
								))}
								<Button
									type="button"
									size="sm"
									variant="ghost"
									className="justify-self-start"
									onClick={() =>
										updateItem("experience", entry.id, {
											bullets: [...entry.bullets, ""],
										})
									}
								>
									<Plus className="size-4" />
									Add highlight
								</Button>
							</div>
						</EntryCard>
					)}
				</SortableList>
			</SectionCard>
		),

		education: (
			<SectionCard
				section="education"
				library={picker("education", "education")}
				onAdd={() => addItem("education", emptyEducation())}
				onMove={moveSection}
			>
				<SortableList
					items={content.education}
					onMove={(from, to) => moveItem("education", from, to)}
				>
					{(entry) => (
						<EntryCard
							key={entry.id}
							id={entry.id}
							sourceId={entry.sourceId}
							onRemove={() => removeItem("education", entry.id)}
						>
							<div className="grid gap-3 sm:grid-cols-2">
								<TextField
									label="Degree"
									value={entry.degree}
									onChange={(event) =>
										updateItem("education", entry.id, {
											degree: event.target.value,
										})
									}
								/>
								<TextField
									label="School"
									value={entry.school}
									onChange={(event) =>
										updateItem("education", entry.id, {
											school: event.target.value,
										})
									}
								/>
								<MonthField
									label="From"
									value={entry.startDate}
									onChange={(event) =>
										updateItem("education", entry.id, {
											startDate: event.target.value,
										})
									}
								/>
								<MonthField
									label="To"
									value={entry.endDate}
									onChange={(event) =>
										updateItem("education", entry.id, {
											endDate: event.target.value,
										})
									}
								/>
							</div>
							<TextAreaField
								label="Notes"
								rows={2}
								value={entry.description}
								onChange={(event) =>
									updateItem("education", entry.id, {
										description: event.target.value,
									})
								}
							/>
						</EntryCard>
					)}
				</SortableList>
			</SectionCard>
		),

		skills: (
			<SectionCard
				section="skills"
				library={picker("skill", "skills")}
				onAdd={() => addItem("skills", emptySkillGroup())}
				onMove={moveSection}
			>
				<SortableList
					items={content.skills}
					onMove={(from, to) => moveItem("skills", from, to)}
				>
					{(group) => (
						<EntryCard
							key={group.id}
							id={group.id}
							sourceId={group.sourceId}
							onRemove={() => removeItem("skills", group.id)}
						>
							<TextField
								label="Group"
								placeholder="Frontend"
								value={group.name}
								onChange={(event) =>
									updateItem("skills", group.id, { name: event.target.value })
								}
							/>
							<TextField
								label="Skills"
								placeholder="React, TypeScript, CSS"
								hint={
									<span className="text-muted-foreground text-xs">
										comma separated
									</span>
								}
								value={group.items.join(", ")}
								onChange={(event) =>
									updateItem("skills", group.id, {
										items: event.target.value
											.split(",")
											.map((item) => item.trim())
											.filter(Boolean),
									})
								}
							/>
						</EntryCard>
					)}
				</SortableList>
			</SectionCard>
		),

		languages: (
			<SectionCard
				section="languages"
				library={picker("language", "languages")}
				onAdd={() => addItem("languages", emptyLanguage())}
				onMove={moveSection}
			>
				<SortableList
					items={content.languages}
					onMove={(from, to) => moveItem("languages", from, to)}
				>
					{(language) => (
						<EntryCard
							key={language.id}
							id={language.id}
							sourceId={language.sourceId}
							onRemove={() => removeItem("languages", language.id)}
						>
							<div className="grid gap-3 sm:grid-cols-2">
								<TextField
									label="Language"
									value={language.name}
									onChange={(event) =>
										updateItem("languages", language.id, {
											name: event.target.value,
										})
									}
								/>
								<TextField
									label="Level"
									placeholder="Native · Fluent · Working"
									value={language.level}
									onChange={(event) =>
										updateItem("languages", language.id, {
											level: event.target.value,
										})
									}
								/>
							</div>
						</EntryCard>
					)}
				</SortableList>
			</SectionCard>
		),

		links: (
			<SectionCard
				section="links"
				library={picker("link", "links")}
				onAdd={() => addItem("links", emptyLink())}
				onMove={moveSection}
			>
				<SortableList
					items={content.links}
					onMove={(from, to) => moveItem("links", from, to)}
				>
					{(link) => (
						<EntryCard
							key={link.id}
							id={link.id}
							sourceId={link.sourceId}
							onRemove={() => removeItem("links", link.id)}
						>
							<div className="grid gap-3 sm:grid-cols-2">
								<TextField
									label="Label"
									placeholder="GitHub"
									value={link.label}
									onChange={(event) =>
										updateItem("links", link.id, { label: event.target.value })
									}
								/>
								<TextField
									label="URL"
									placeholder="github.com/you"
									value={link.url}
									onChange={(event) =>
										updateItem("links", link.id, { url: event.target.value })
									}
								/>
							</div>
						</EntryCard>
					)}
				</SortableList>
			</SectionCard>
		),

		hobbies: (
			<SectionCard
				section="hobbies"
				library={picker("hobby", "hobbies")}
				onAdd={() => addItem("hobbies", emptyHobby())}
				onMove={moveSection}
			>
				<SortableList
					items={content.hobbies}
					onMove={(from, to) => moveItem("hobbies", from, to)}
				>
					{(hobby) => (
						<EntryCard
							key={hobby.id}
							id={hobby.id}
							sourceId={hobby.sourceId}
							onRemove={() => removeItem("hobbies", hobby.id)}
						>
							<TextField
								label="Hobby"
								placeholder="Bouldering"
								value={hobby.name}
								onChange={(event) =>
									updateItem("hobbies", hobby.id, { name: event.target.value })
								}
							/>
						</EntryCard>
					)}
				</SortableList>
			</SectionCard>
		),

		references: (
			<SectionCard
				section="references"
				library={picker("reference", "references")}
				onAdd={() => addItem("references", emptyReference())}
				onMove={moveSection}
			>
				<div className="flex items-center gap-2">
					<Switch
						id="references-on-request"
						checked={content.referencesOnRequest}
						onCheckedChange={(referencesOnRequest) =>
							patch({ referencesOnRequest })
						}
					/>
					<Label htmlFor="references-on-request">
						Just print "References available on request"
					</Label>
				</div>

				{!content.referencesOnRequest && (
					<SortableList
						items={content.references}
						onMove={(from, to) => moveItem("references", from, to)}
					>
						{(reference) => (
							<EntryCard
								key={reference.id}
								id={reference.id}
								sourceId={reference.sourceId}
								onRemove={() => removeItem("references", reference.id)}
							>
								<div className="grid gap-3 sm:grid-cols-2">
									<TextField
										label="Name"
										value={reference.name}
										onChange={(event) =>
											updateItem("references", reference.id, {
												name: event.target.value,
											})
										}
									/>
									<TextField
										label="Role"
										placeholder="Engineering Manager"
										value={reference.role}
										onChange={(event) =>
											updateItem("references", reference.id, {
												role: event.target.value,
											})
										}
									/>
									<TextField
										label="Company"
										value={reference.company}
										onChange={(event) =>
											updateItem("references", reference.id, {
												company: event.target.value,
											})
										}
									/>
									<TextField
										label="Email"
										type="email"
										value={reference.email}
										onChange={(event) =>
											updateItem("references", reference.id, {
												email: event.target.value,
											})
										}
									/>
									<TextField
										label="Phone"
										value={reference.phone}
										onChange={(event) =>
											updateItem("references", reference.id, {
												phone: event.target.value,
											})
										}
									/>
								</div>
							</EntryCard>
						)}
					</SortableList>
				)}
			</SectionCard>
		),
	};

	return (
		<div className="grid gap-4">
			<div className="flex flex-wrap items-center gap-3">
				<AccentPicker
					value={content.accent}
					onChange={(accent) => patch({ accent })}
				/>

				{/* What the template prints its own words in, and which side of a
				    library entry gets copied when one is picked. */}
				<div className="flex items-center gap-2">
					<Label htmlFor="document-locale" className="text-muted-foreground">
						Language
					</Label>
					<Select
						value={locale}
						onValueChange={(next) => patch({ locale: next as Locale })}
					>
						<SelectTrigger id="document-locale" size="sm">
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							{LOCALES.map((option) => (
								<SelectItem key={option} value={option}>
									{LOCALE_LABELS[option].name}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</div>
			</div>

			<Card>
				<CardHeader>
					<CardTitle className="text-base">Profile</CardTitle>
				</CardHeader>
				<CardContent className="grid gap-3">
					<PhotoPicker
						url={profile.photoUrl}
						onChange={(photoUrl) =>
							patch({ profile: { ...profile, photoUrl } })
						}
					/>

					<div className="grid gap-3 sm:grid-cols-2">
						<TextField
							label="First name"
							value={profile.firstName}
							onChange={(event) =>
								patch({
									profile: { ...profile, firstName: event.target.value },
								})
							}
						/>
						<TextField
							label="Last name"
							value={profile.lastName}
							onChange={(event) =>
								patch({ profile: { ...profile, lastName: event.target.value } })
							}
						/>
					</div>
					<TextField
						label="Headline"
						placeholder="Senior Frontend Developer"
						value={profile.headline}
						onChange={(event) =>
							patch({ profile: { ...profile, headline: event.target.value } })
						}
					/>
					<div className="grid gap-3 sm:grid-cols-2">
						<TextField
							label="Email"
							type="email"
							value={profile.email}
							onChange={(event) =>
								patch({ profile: { ...profile, email: event.target.value } })
							}
						/>
						<TextField
							label="Phone"
							value={profile.phone}
							onChange={(event) =>
								patch({ profile: { ...profile, phone: event.target.value } })
							}
						/>
						<TextField
							label="Location"
							value={profile.location}
							onChange={(event) =>
								patch({ profile: { ...profile, location: event.target.value } })
							}
						/>
						<TextField
							label="Website"
							value={profile.website}
							onChange={(event) =>
								patch({ profile: { ...profile, website: event.target.value } })
							}
						/>
					</div>
					<TextAreaField
						label="Summary"
						rows={4}
						value={profile.summary}
						hint={
							<AiButton
								value={profile.summary}
								mode="summary"
								onRewrite={(summary) =>
									patch({ profile: { ...profile, summary } })
								}
							/>
						}
						onChange={(event) =>
							patch({ profile: { ...profile, summary: event.target.value } })
						}
					/>
				</CardContent>
			</Card>

			{sectionOrder.map((section) => (
				<div key={section}>{sections[section]}</div>
			))}
		</div>
	);
};
