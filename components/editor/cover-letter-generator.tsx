"use client";

import { Loader2, Sparkles } from "lucide-react";
import { useState } from "react";
import { Button } from "~/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "~/components/ui/select";
import { Textarea } from "~/components/ui/textarea";
import type { DocumentSummary } from "~/data/routes/documents.router";
import { toParagraphs, useCoverLetterDraft } from "~/hooks/useAi";

/**
 * Drafts the letter body from a job ad, grounded in one of the user's CVs.
 * The draft is never written straight into the document — it lands in a
 * textarea the user can edit and then accept.
 */
export const CoverLetterGenerator = ({
	resumes,
	onAccept,
}: {
	resumes: DocumentSummary[];
	onAccept: (paragraphs: string[], company: string) => void;
}) => {
	const [open, setOpen] = useState(false);
	const [jobAd, setJobAd] = useState("");
	const [company, setCompany] = useState("");
	const [resumeId, setResumeId] = useState<string>("");
	const { mutate, isPending, draft, setDraft } = useCoverLetterDraft();

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<Button type="button" variant="outline" size="sm">
					<Sparkles className="size-4" />
					Draft with AI
				</Button>
			</DialogTrigger>

			<DialogContent className="sm:max-w-2xl">
				<DialogHeader>
					<DialogTitle>Draft this letter</DialogTitle>
					<DialogDescription>
						Paste the job ad. The draft is grounded in the CV you pick, so it
						can only use experience you actually have.
					</DialogDescription>
				</DialogHeader>

				<div className="grid gap-4">
					<div className="grid gap-3 sm:grid-cols-2">
						<div className="grid gap-1.5">
							<Label htmlFor="generator-company">Company</Label>
							<Input
								id="generator-company"
								value={company}
								placeholder="Acme AS"
								onChange={(event) => setCompany(event.target.value)}
							/>
						</div>

						<div className="grid gap-1.5">
							<Label htmlFor="generator-resume">Base it on</Label>
							<Select value={resumeId} onValueChange={setResumeId}>
								<SelectTrigger id="generator-resume">
									<SelectValue placeholder="Pick a CV" />
								</SelectTrigger>
								<SelectContent>
									{resumes.map((resume) => (
										<SelectItem key={resume.id} value={resume.id}>
											{resume.title}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
					</div>

					<div className="grid gap-1.5">
						<Label htmlFor="generator-job-ad">Job ad</Label>
						<Textarea
							id="generator-job-ad"
							rows={6}
							value={jobAd}
							placeholder="Paste the posting here"
							onChange={(event) => setJobAd(event.target.value)}
						/>
					</div>

					{Boolean(draft) && (
						<div className="grid gap-1.5">
							<Label htmlFor="generator-draft">Draft</Label>
							<Textarea
								id="generator-draft"
								rows={10}
								value={draft}
								onChange={(event) => setDraft(event.target.value)}
							/>
						</div>
					)}
				</div>

				<DialogFooter className="gap-2 sm:justify-between">
					<Button
						type="button"
						variant="outline"
						disabled={!jobAd.trim() || isPending}
						onClick={() =>
							mutate({
								jobAd,
								company: company || undefined,
								resumeId: resumeId || undefined,
							})
						}
					>
						{isPending ? (
							<Loader2 className="size-4 animate-spin" />
						) : (
							<Sparkles className="size-4" />
						)}
						{draft ? "Regenerate" : "Generate"}
					</Button>

					<Button
						type="button"
						disabled={!draft.trim() || isPending}
						onClick={() => {
							onAccept(toParagraphs(draft), company);
							setOpen(false);
						}}
					>
						Use this draft
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
};
