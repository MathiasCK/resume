import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { COLORS, registerFonts } from "~/components/pdf/fonts";
import type { CoverLetterContent } from "~/lib/schemas";

registerFonts();

const styles = StyleSheet.create({
	page: {
		fontFamily: "Inter",
		fontSize: 10,
		lineHeight: 1.6,
		color: COLORS.text,
		paddingTop: 56,
		paddingBottom: 64,
		paddingHorizontal: 60,
	},
	name: { fontSize: 20, fontWeight: 700, letterSpacing: -0.5, lineHeight: 1.2 },
	headline: {
		fontSize: 10.5,
		fontWeight: 500,
		color: COLORS.muted,
		marginTop: 2,
	},
	contact: {
		flexDirection: "row",
		flexWrap: "wrap",
		marginTop: 6,
		fontSize: 9,
		color: COLORS.muted,
	},
	contactItem: { marginRight: 10 },
	rule: {
		marginTop: 18,
		borderBottomWidth: 0.75,
		borderBottomColor: COLORS.rule,
	},
	meta: { marginTop: 22, fontSize: 9.5, color: COLORS.muted },
	recipient: { marginTop: 18 },
	recipientLine: { fontSize: 10 },
	subject: { marginTop: 22, fontSize: 11, fontWeight: 600 },
	greeting: { marginTop: 18 },
	paragraph: { marginTop: 12 },
	closing: { marginTop: 22 },
	signature: { marginTop: 18, fontWeight: 600 },
});

export const CoverLetterDocument = ({
	content,
}: {
	content: CoverLetterContent;
}) => {
	const { sender, recipient } = content;

	const contactItems = [sender.email, sender.phone, sender.location].filter(
		Boolean,
	);

	const recipientLines = [
		recipient.name,
		recipient.company,
		recipient.address,
	].filter(Boolean);

	const paragraphs = content.paragraphs.filter((text) => text.trim());

	return (
		<Document
			title={content.subject || "Cover letter"}
			author={sender.fullName}
		>
			<Page size="A4" style={styles.page}>
				<View>
					<Text style={styles.name}>{sender.fullName || "Your name"}</Text>
					{Boolean(sender.headline.trim()) && (
						<Text style={styles.headline}>{sender.headline}</Text>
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

				<View style={styles.rule} />

				{Boolean(content.date.trim()) && (
					<Text style={styles.meta}>{content.date}</Text>
				)}

				{Boolean(recipientLines.length) && (
					<View style={styles.recipient}>
						{recipientLines.map((line, index) => (
							<Text key={index} style={styles.recipientLine}>
								{line}
							</Text>
						))}
					</View>
				)}

				{Boolean(content.subject.trim()) && (
					<Text style={styles.subject}>{content.subject}</Text>
				)}

				{Boolean(content.greeting.trim()) && (
					<Text style={styles.greeting}>{content.greeting}</Text>
				)}

				{paragraphs.map((paragraph, index) => (
					<Text key={index} style={styles.paragraph}>
						{paragraph}
					</Text>
				))}

				{Boolean(content.closing.trim()) && (
					<Text style={styles.closing}>{content.closing}</Text>
				)}

				{Boolean(content.signature.trim() || sender.fullName) && (
					<Text style={styles.signature}>
						{content.signature.trim() || sender.fullName}
					</Text>
				)}
			</Page>
		</Document>
	);
};
