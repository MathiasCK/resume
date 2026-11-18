"use client";

import { Copy, MoreHorizontal, Trash2 } from "lucide-react";
import { Button } from "~/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { useDeleteDocument, useDuplicateDocument } from "~/hooks/useDocuments";

export const DocumentActions = ({ id }: { id: string }) => {
	const duplicate = useDuplicateDocument();
	const remove = useDeleteDocument();

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button
					size="icon"
					variant="ghost"
					className="relative z-10 size-7 opacity-0 transition-opacity group-hover:opacity-100 data-[state=open]:opacity-100"
					aria-label="Document actions"
				>
					<MoreHorizontal className="size-4" />
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end">
				<DropdownMenuItem onSelect={() => duplicate.mutate({ id })}>
					<Copy className="size-4" />
					Duplicate
				</DropdownMenuItem>
				<DropdownMenuItem
					variant="destructive"
					onSelect={() => remove.mutate({ id })}
				>
					<Trash2 className="size-4" />
					Delete
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
};
