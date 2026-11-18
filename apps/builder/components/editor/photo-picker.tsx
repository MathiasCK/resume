"use client";

import { Check, ImagePlus, Loader2, Trash2, User } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "~/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "~/components/ui/dialog";
import { Label } from "~/components/ui/label";
import { Skeleton } from "~/components/ui/skeleton";
import { useDeletePhoto, usePhotos, useUploadPhoto } from "~/hooks/usePhotos";
import { cn } from "~/lib/utils";

/**
 * Photos live in a per-user library rather than on the document, so one upload
 * can be reused across CVs — or a different one picked per application. The
 * document only ever stores the chosen URL.
 */
export const PhotoPicker = ({
	url,
	onChange,
}: {
	url: string;
	onChange: (url: string) => void;
}) => {
	const [open, setOpen] = useState(false);
	const input = useRef<HTMLInputElement>(null);
	const { data: photos, isPending } = usePhotos();
	const upload = useUploadPhoto();
	const remove = useDeletePhoto();

	return (
		<div className="grid gap-1.5">
			<Label>Photo</Label>

			<div className="flex items-center gap-3">
				<div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full border bg-muted">
					{url ? (
						// biome-ignore lint/performance/noImgElement: cross-origin blob avatar
						<img src={url} alt="" className="size-full object-cover" />
					) : (
						<User className="size-6 text-muted-foreground" />
					)}
				</div>

				<div className="flex flex-wrap items-center gap-2">
					<Dialog open={open} onOpenChange={setOpen}>
						<DialogTrigger asChild>
							<Button type="button" size="sm" variant="outline">
								<ImagePlus className="size-4" />
								{url ? "Change photo" : "Add a photo"}
							</Button>
						</DialogTrigger>

						<DialogContent className="sm:max-w-lg">
							<DialogHeader>
								<DialogTitle>Your photos</DialogTitle>
								<DialogDescription>
									Pick one for this CV. Deleting a photo also removes it from
									any other document using it.
								</DialogDescription>
							</DialogHeader>

							<div className="grid max-h-80 grid-cols-3 gap-3 overflow-y-auto sm:grid-cols-4">
								<button
									type="button"
									className="flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border border-dashed text-muted-foreground text-xs transition-colors hover:border-foreground hover:text-foreground"
									disabled={upload.isPending}
									onClick={() => input.current?.click()}
								>
									{upload.isPending ? (
										<Loader2 className="size-5 animate-spin" />
									) : (
										<ImagePlus className="size-5" />
									)}
									Upload
								</button>

								{isPending
									? [0, 1, 2].map((key) => (
											<Skeleton
												key={key}
												className="aspect-square rounded-lg"
											/>
										))
									: photos?.map((item) => (
											<div key={item.id} className="group relative">
												<button
													type="button"
													aria-label="Use this photo"
													className={cn(
														"size-full overflow-hidden rounded-lg border-2 transition-colors",
														item.url === url
															? "border-foreground"
															: "border-transparent hover:border-muted-foreground",
													)}
													onClick={() => {
														onChange(item.url);
														setOpen(false);
													}}
												>
													{/* biome-ignore lint/performance/noImgElement: cross-origin blob image */}
													<img
														src={item.url}
														alt=""
														className="aspect-square size-full object-cover"
													/>
												</button>

												{item.url === url && (
													<span className="pointer-events-none absolute top-1 left-1 rounded-full bg-foreground p-1 text-background">
														<Check className="size-3" />
													</span>
												)}

												<Button
													type="button"
													size="icon"
													variant="secondary"
													aria-label="Delete photo"
													className="absolute top-1 right-1 size-6 opacity-0 transition-opacity group-hover:opacity-100"
													disabled={remove.isPending}
													onClick={() =>
														remove.mutate(
															{ id: item.id },
															{
																onSuccess: () => {
																	if (item.url === url) onChange("");
																},
															},
														)
													}
												>
													<Trash2 className="size-3" />
												</Button>
											</div>
										))}
							</div>
						</DialogContent>
					</Dialog>

					{Boolean(url) && (
						<Button
							type="button"
							size="sm"
							variant="ghost"
							className="text-muted-foreground"
							onClick={() => onChange("")}
						>
							Use no photo
						</Button>
					)}
				</div>
			</div>

			<input
				ref={input}
				type="file"
				accept="image/jpeg,image/png,image/webp"
				className="hidden"
				onChange={(event) => {
					const file = event.target.files?.[0];

					if (file) {
						upload.mutate(file, { onSuccess: (photo) => onChange(photo.url) });
					}

					event.target.value = "";
				}}
			/>
		</div>
	);
};
