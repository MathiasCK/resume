import {
	Document,
	Image,
	Page,
	StyleSheet,
	Text,
	View,
} from "@react-pdf/renderer";
import type { Locale } from "@resume/i18n";
import type { ResumeContent, ResumeSection } from "@resume/schemas";
import { accentOf, RESUME_TEXT, sectionLabels } from "@resume/schemas";
import { formatRange } from "@resume/utils";
import { Children, type PropsWithChildren } from "react";
import { COLORS } from "./fonts";

const createStyles = (accent: ReturnType<typeof accentOf>) =>
	StyleSheet.create({
		page: {
			fontFamily: "Inter",
			fontSize: 10,
			lineHeight: 1.6,
			color: COLORS.text,
			paddingTop: 54,
			paddingBottom: 62,
			paddingHorizontal: 48,
		},
		header: {
			flexDirection: "row",
			alignItems: "flex-start",
			justifyContent: "space-between",
		},
		headerDetails: { flex: 1, paddingRight: 16 },
		photo: {
			width: 88,
			height: 88,
			borderRadius: 44,
			objectFit: "cover",
			borderWidth: 2,
			borderColor: accent.rule,
		},
		name: {
			fontSize: 30,
			fontWeight: 700,
			letterSpacing: -1,
			lineHeight: 1.2,
		},
		headline: {
			fontSize: 11,
			fontWeight: 500,
			color: accent.color,
			marginTop: 6,
		},
		headerRule: {
			marginTop: 22,
			borderBottomWidth: 2,
			borderBottomColor: accent.rule,
		},
		contact: {
			flexDirection: "row",
			flexWrap: "wrap",
			marginTop: 8,
			color: COLORS.muted,
			fontSize: 9,
		},
		contactItem: { marginRight: 10 },
		summary: { marginTop: 18, paddingLeft: 96, color: COLORS.muted },
		section: { marginTop: 24 },
		sectionRow: { flexDirection: "row" },
		sectionGutter: { width: 96, paddingRight: 14 },
		sectionBody: { flex: 1 },
		sectionRest: { paddingLeft: 96 },
		sectionTitle: {
			fontSize: 8.5,
			fontWeight: 700,
			letterSpacing: 1.4,
			textTransform: "uppercase",
			color: accent.color,
			marginTop: 2,
		},
		entry: { marginTop: 14 },
		entryHeader: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "flex-start",
		},
		entryTitle: { fontSize: 11, fontWeight: 600, flex: 1, paddingRight: 12 },
		entryMeta: { fontSize: 9, color: COLORS.muted },
		entrySubtitle: { fontSize: 9.5, fontWeight: 500, color: COLORS.muted },
		bullets: { marginTop: 6 },
		bullet: { flexDirection: "row", marginTop: 3.5 },
		bulletDot: { width: 10, color: accent.color },
		bulletText: { flex: 1 },
		row: { flexDirection: "row", alignItems: "baseline", marginTop: 4 },
		rowLabel: { fontWeight: 600, marginRight: 4 },
		rowValue: { fontSize: 9.5, color: COLORS.muted },
		referenceName: { fontSize: 10, fontWeight: 600 },
		pageNumber: {
			position: "absolute",
			bottom: 28,
			left: 52,
			right: 52,
			textAlign: "center",
			fontSize: 8,
			color: COLORS.muted,
		},
	});

type Styles = ReturnType<typeof createStyles>;

const cache = new Map<string, Styles>();

const getStyles = (id: string) => {
	const cached = cache.get(id);

	if (cached) return cached;

	const styles = createStyles(accentOf(id));

	cache.set(id, styles);

	return styles;
};

/**
 * Sections flow across pages. Marking the whole section `wrap={false}` makes
 * it atomic, so a section that doesn't fit in what's left of the page jumps to
 * the next one and leaves the rest of the page blank — individual entries are
 * the right unit to keep whole, and they set `wrap={false}` themselves.
 *
 * The heading is grouped with the first entry in one unbreakable block so a
 * heading is never left stranded at the foot of a page. (`minPresenceAhead`
 * reads like the tool for this but doesn't fire here.)
 */
const Section = ({
	styles,
	title,
	children,
}: PropsWithChildren<{ styles: Styles; title: string }>) => {
	const [first, ...rest] = Children.toArray(children);

	return (
		<View style={styles.section}>
			<View style={styles.sectionRow} wrap={false}>
				<View style={styles.sectionGutter}>
					<Text style={styles.sectionTitle}>{title}</Text>
				</View>
				<View style={styles.sectionBody}>{first}</View>
			</View>
			{rest.length > 0 && <View style={styles.sectionRest}>{rest}</View>}
		</View>
	);
};

const Bullets = ({ styles, items }: { styles: Styles; items: string[] }) => {
	const visible = items.filter((item) => item.trim());

	if (!visible.length) return null;

	return (
		<View style={styles.bullets}>
			{visible.map((item, index) => (
				<View key={index} style={styles.bullet}>
					<Text style={styles.bulletDot}>•</Text>
					<Text style={styles.bulletText}>{item}</Text>
				</View>
			))}
		</View>
	);
};

const sectionContent = (
	content: ResumeContent,
	section: ResumeSection,
	locale: Locale,
) => {
	const styles = getStyles(content.accent);
	const labels = sectionLabels(locale);
	const text = RESUME_TEXT[locale];
	const range = (start: string, end: string, current: boolean) =>
		formatRange(start, end, current, {
			locale: text.dateLocale,
			present: text.present,
		});

	switch (section) {
		case "experience":
			return content.experience.length ? (
				<Section key={section} styles={styles} title={labels[section]}>
					{content.experience.map((entry) => (
						<View key={entry.id} style={styles.entry} wrap={false}>
							<View style={styles.entryHeader}>
								<Text style={styles.entryTitle}>{entry.role}</Text>
								<Text style={styles.entryMeta}>
									{range(entry.startDate, entry.endDate, entry.current)}
								</Text>
							</View>
							<Text style={styles.entrySubtitle}>
								{[entry.company, entry.location].filter(Boolean).join(" · ")}
							</Text>
							<Bullets styles={styles} items={entry.bullets} />
						</View>
					))}
				</Section>
			) : null;

		case "education":
			return content.education.length ? (
				<Section key={section} styles={styles} title={labels[section]}>
					{content.education.map((entry) => (
						<View key={entry.id} style={styles.entry} wrap={false}>
							<View style={styles.entryHeader}>
								<Text style={styles.entryTitle}>{entry.degree}</Text>
								<Text style={styles.entryMeta}>
									{range(entry.startDate, entry.endDate, entry.current)}
								</Text>
							</View>
							<Text style={styles.entrySubtitle}>
								{[entry.school, entry.location].filter(Boolean).join(" · ")}
							</Text>
							{Boolean(entry.description.trim()) && (
								<Text style={styles.bullets}>{entry.description}</Text>
							)}
						</View>
					))}
				</Section>
			) : null;

		case "skills":
			return content.skills.length ? (
				<Section key={section} styles={styles} title={labels[section]}>
					{content.skills.map((group) => (
						<View key={group.id} style={styles.row}>
							{Boolean(group.name.trim()) && (
								<Text style={styles.rowLabel}>{group.name}:</Text>
							)}
							<Text style={styles.bulletText}>{group.items.join(" · ")}</Text>
						</View>
					))}
				</Section>
			) : null;

		case "hobbies": {
			// Entries in the model, one line on the page — a CV doesn't give
			// bouldering its own paragraph.
			const hobbies = content.hobbies
				.map((hobby) => hobby.name.trim())
				.filter(Boolean);

			return hobbies.length ? (
				<Section key={section} styles={styles} title={labels[section]}>
					<View style={styles.row}>
						<Text style={styles.bulletText}>{hobbies.join(" · ")}</Text>
					</View>
				</Section>
			) : null;
		}

		case "languages":
			return content.languages.length ? (
				<Section key={section} styles={styles} title={labels[section]}>
					{content.languages.map((language) => (
						<View key={language.id} style={styles.row}>
							<Text style={styles.rowLabel}>{language.name}</Text>
							<Text style={styles.rowValue}>{language.level}</Text>
						</View>
					))}
				</Section>
			) : null;

		case "references":
			if (content.referencesOnRequest) {
				return (
					<Section key={section} styles={styles} title={labels[section]}>
						<Text style={styles.bullets}>{text.referencesOnRequest}</Text>
					</Section>
				);
			}

			return content.references.length ? (
				<Section key={section} styles={styles} title={labels[section]}>
					{content.references.map((reference) => (
						<View key={reference.id} style={styles.entry} wrap={false}>
							<Text style={styles.referenceName}>{reference.name}</Text>
							<Text style={styles.entrySubtitle}>
								{[reference.role, reference.company]
									.filter(Boolean)
									.join(" · ")}
							</Text>
							<Text style={styles.entryMeta}>
								{[reference.email, reference.phone].filter(Boolean).join(" · ")}
							</Text>
						</View>
					))}
				</Section>
			) : null;

		case "links":
			return content.links.length ? (
				<Section key={section} styles={styles} title={labels[section]}>
					{content.links.map((link) => (
						<View key={link.id} style={styles.row}>
							<Text style={styles.rowLabel}>{link.label}</Text>
							<Text style={styles.rowValue}>{link.url}</Text>
						</View>
					))}
				</Section>
			) : null;
	}
};

export const ResumeDocument = ({
	content,
	locale,
}: {
	content: ResumeContent;
	/**
	 * Drives section headings, month names and the references line. Defaults to
	 * the language the document itself says it is written in — an override is
	 * only for rendering the same body under different headings.
	 */
	locale?: Locale;
}) => {
	const documentLocale = locale ?? content.locale;
	const { profile } = content;
	const styles = getStyles(content.accent);
	const fullName = [profile.firstName, profile.lastName]
		.filter(Boolean)
		.join(" ");

	const contactItems = [
		profile.email,
		profile.phone,
		profile.location,
		profile.website,
	].filter(Boolean);

	return (
		<Document title={fullName || "CV"} author={fullName}>
			<Page size="A4" style={styles.page}>
				<View style={styles.header}>
					<View style={styles.headerDetails}>
						<Text style={styles.name}>{fullName || "Your name"}</Text>

						{Boolean(profile.headline.trim()) && (
							<Text style={styles.headline}>{profile.headline}</Text>
						)}

						{Boolean(contactItems.length) && (
							<View style={styles.contact}>
								{contactItems.map((item, index) => (
									<Text key={index} style={styles.contactItem}>
										{item}
									</Text>
								))}
							</View>
						)}
					</View>

					{Boolean(profile.photoUrl) && (
						<Image src={profile.photoUrl} style={styles.photo} />
					)}
				</View>

				<View style={styles.headerRule} />

				{Boolean(profile.summary.trim()) && (
					<Text style={styles.summary}>{profile.summary}</Text>
				)}

				{content.sectionOrder.map((section) =>
					sectionContent(content, section, documentLocale),
				)}

				<Text
					style={styles.pageNumber}
					render={({ pageNumber, totalPages }) =>
						totalPages > 1 ? `${pageNumber} / ${totalPages}` : ""
					}
					fixed
				/>
			</Page>
		</Document>
	);
};
