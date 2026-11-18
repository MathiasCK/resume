"use client";

import { Plus, Trash2 } from "lucide-react";
import { AccentPicker } from "~/components/editor/accent-picker";
import { AiButton } from "~/components/editor/ai-button";
import { CoverLetterGenerator } from "~/components/editor/cover-letter-generator";
import { TextField } from "~/components/editor/field";
import { Button } from "~/components/ui/button";
import {
	Card,
	CardAction,
	CardContent,
	CardHeader,
	CardTitle,
} from "~/components/ui/card";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import type { DocumentSummary } from "~/data/routes/documents.router";
import { useCoverLetterEditor } from "~/hooks/useEditor";

export const CoverLetterEditor = ({
	resumes,
}: {
	resumes: DocumentSummary[];
}) => {
	const { content, patch, setParagraph, addParagraph, removeParagraph } =
		useCoverLetterEditor();

	if (!content) return null;

	const { sender, recipient } = content;

	return (
		<div className="grid gap-4">
			<AccentPicker
				value={content.accent}
				onChange={(accent) => patch({ accent })}
			/>

			<Card>
				<CardHeader>
					<CardTitle className="text-base">You</CardTitle>
				</CardHeader>
				<CardContent className="grid gap-3">
					<div className="grid gap-3 sm:grid-cols-2">
						<TextField
							label="Full name"
							value={sender.fullName}
							onChange={(event) =>
								patch({ sender: { ...sender, fullName: event.target.value } })
							}
						/>
						<TextField
							label="Headline"
							value={sender.headline}
							onChange={(event) =>
								patch({ sender: { ...sender, headline: event.target.value } })
							}
						/>
						<TextField
							label="Email"
							type="email"
							value={sender.email}
							onChange={(event) =>
								patch({ sender: { ...sender, email: event.target.value } })
							}
						/>
						<TextField
							label="Phone"
							value={sender.phone}
							onChange={(event) =>
								patch({ sender: { ...sender, phone: event.target.value } })
							}
						/>
					</div>
					<TextField
						label="Location"
						value={sender.location}
						onChange={(event) =>
							patch({ sender: { ...sender, location: event.target.value } })
						}
					/>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle className="text-base">Addressed to</CardTitle>
				</CardHeader>
				<CardContent className="grid gap-3">
					<div className="grid gap-3 sm:grid-cols-2">
						<TextField
							label="Recipient"
							placeholder="Hiring manager's name"
							value={recipient.name}
							onChange={(event) =>
								patch({ recipient: { ...recipient, name: event.target.value } })
							}
						/>
						<TextField
							label="Company"
							value={recipient.company}
							onChange={(event) =>
								patch({
									recipient: { ...recipient, company: event.target.value },
								})
							}
						/>
						<TextField
							label="Address"
							value={recipient.address}
							onChange={(event) =>
								patch({
									recipient: { ...recipient, address: event.target.value },
								})
							}
						/>
						<TextField
							label="Date"
							placeholder="18 November 2026"
							value={content.date}
							onChange={(event) => patch({ date: event.target.value })}
						/>
					</div>
					<TextField
						label="Subject"
						placeholder="Application for Senior Frontend Developer"
						value={content.subject}
						onChange={(event) => patch({ subject: event.target.value })}
					/>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle className="text-base">Letter</CardTitle>
					<CardAction>
						<CoverLetterGenerator
							resumes={resumes}
							onAccept={(paragraphs, company) =>
								patch({
									paragraphs,
									...(company && {
										recipient: {
											...recipient,
											company: recipient.company || company,
										},
									}),
								})
							}
						/>
					</CardAction>
				</CardHeader>
				<CardContent className="grid gap-3">
					<TextField
						label="Greeting"
						value={content.greeting}
						onChange={(event) => patch({ greeting: event.target.value })}
					/>

					<div className="grid gap-3">
						<Label>Body</Label>
						{content.paragraphs.map((paragraph, index) => (
							<div key={index} className="grid gap-1">
								<div className="flex items-start gap-2">
									<Textarea
										className="flex-1"
										rows={4}
										value={paragraph}
										onChange={(event) =>
											setParagraph(index, event.target.value)
										}
									/>
									<Button
										type="button"
										size="icon"
										variant="ghost"
										className="size-8 text-muted-foreground hover:text-destructive"
										aria-label="Remove paragraph"
										onClick={() => removeParagraph(index)}
									>
										<Trash2 className="size-4" />
									</Button>
								</div>
								<div className="flex justify-end">
									<AiButton
										value={paragraph}
										mode="paragraph"
										onRewrite={(text) => setParagraph(index, text)}
									/>
								</div>
							</div>
						))}
						<Button
							type="button"
							size="sm"
							variant="ghost"
							className="justify-self-start"
							onClick={addParagraph}
						>
							<Plus className="size-4" />
							Add paragraph
						</Button>
					</div>

					<div className="grid gap-3 sm:grid-cols-2">
						<TextField
							label="Closing"
							value={content.closing}
							onChange={(event) => patch({ closing: event.target.value })}
						/>
						<TextField
							label="Signature"
							placeholder={sender.fullName}
							value={content.signature}
							onChange={(event) => patch({ signature: event.target.value })}
						/>
					</div>
				</CardContent>
			</Card>
		</div>
	);
};
