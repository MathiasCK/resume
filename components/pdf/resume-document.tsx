import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { PropsWithChildren } from "react";
import { COLORS, registerFonts } from "~/components/pdf/fonts";
import type { ResumeContent, ResumeSection } from "~/lib/schemas";
import { SECTION_LABELS } from "~/lib/schemas";
import { formatRange } from "~/lib/utils";

registerFonts();

const styles = StyleSheet.create({
	page: {
		fontFamily: "Inter",
		fontSize: 9.5,
		lineHeight: 1.5,
		color: COLORS.text,
		paddingTop: 48,
		paddingBottom: 56,
		paddingHorizontal: 52,
	},
	name: { fontSize: 23, fontWeight: 700, letterSpacing: -0.6, lineHeight: 1.2 },
	headline: {
		fontSize: 11,
		fontWeight: 500,
		color: COLORS.muted,
		marginTop: 2,
	},
	contact: {
		flexDirection: "row",
		flexWrap: "wrap",
		marginTop: 8,
		color: COLORS.muted,
		fontSize: 9,
	},
	contactItem: { marginRight: 10 },
	summary: { marginTop: 12 },
	section: { marginTop: 18 },
	sectionTitle: {
		fontSize: 9,
		fontWeight: 700,
		letterSpacing: 1.1,
		textTransform: "uppercase",
		paddingBottom: 4,
		borderBottomWidth: 0.75,
		borderBottomColor: COLORS.rule,
	},
	entry: { marginTop: 10 },
	entryHeader: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "flex-start",
	},
	entryTitle: { fontSize: 10.5, fontWeight: 600, flex: 1, paddingRight: 12 },
	entryMeta: { fontSize: 9, color: COLORS.muted },
	entrySubtitle: { fontSize: 9.5, fontWeight: 500, color: COLORS.muted },
	bullets: { marginTop: 4 },
	bullet: { flexDirection: "row", marginTop: 2 },
	bulletDot: { width: 10 },
	bulletText: { flex: 1 },
	row: { flexDirection: "row", alignItems: "baseline", marginTop: 4 },
	rowLabel: { fontWeight: 600, marginRight: 4 },
	rowValue: { fontSize: 9.5, color: COLORS.muted },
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

const Section = ({ title, children }: PropsWithChildren<{ title: string }>) => (
	<View style={styles.section} wrap={false}>
		<Text style={styles.sectionTitle}>{title}</Text>
		{children}
	</View>
);

const Bullets = ({ items }: { items: string[] }) => {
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

const sectionContent = (content: ResumeContent, section: ResumeSection) => {
	switch (section) {
		case "experience":
			return content.experience.length ? (
				<Section key={section} title={SECTION_LABELS[section]}>
					{content.experience.map((entry) => (
						<View key={entry.id} style={styles.entry} wrap={false}>
							<View style={styles.entryHeader}>
								<Text style={styles.entryTitle}>{entry.role}</Text>
								<Text style={styles.entryMeta}>
									{formatRange(entry.startDate, entry.endDate, entry.current)}
								</Text>
							</View>
							<Text style={styles.entrySubtitle}>
								{[entry.company, entry.location].filter(Boolean).join(" · ")}
							</Text>
							<Bullets items={entry.bullets} />
						</View>
					))}
				</Section>
			) : null;

		case "education":
			return content.education.length ? (
				<Section key={section} title={SECTION_LABELS[section]}>
					{content.education.map((entry) => (
						<View key={entry.id} style={styles.entry} wrap={false}>
							<View style={styles.entryHeader}>
								<Text style={styles.entryTitle}>{entry.degree}</Text>
								<Text style={styles.entryMeta}>
									{formatRange(entry.startDate, entry.endDate, entry.current)}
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
				<Section key={section} title={SECTION_LABELS[section]}>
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

		case "languages":
			return content.languages.length ? (
				<Section key={section} title={SECTION_LABELS[section]}>
					{content.languages.map((language) => (
						<View key={language.id} style={styles.row}>
							<Text style={styles.rowLabel}>{language.name}</Text>
							<Text style={styles.rowValue}>{language.level}</Text>
						</View>
					))}
				</Section>
			) : null;

		case "links":
			return content.links.length ? (
				<Section key={section} title={SECTION_LABELS[section]}>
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

export const ResumeDocument = ({ content }: { content: ResumeContent }) => {
	const { profile } = content;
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
				<View>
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
					{Boolean(profile.summary.trim()) && (
						<Text style={styles.summary}>{profile.summary}</Text>
					)}
				</View>

				{content.sectionOrder.map((section) =>
					sectionContent(content, section),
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
