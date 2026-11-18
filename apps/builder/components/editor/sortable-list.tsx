"use client";

import {
	closestCenter,
	DndContext,
	type DragEndEvent,
	KeyboardSensor,
	PointerSensor,
	useSensor,
	useSensors,
} from "@dnd-kit/core";
import {
	SortableContext,
	sortableKeyboardCoordinates,
	useSortable,
	verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { cn } from "@resume/utils";
import { GripVertical } from "lucide-react";
import type { ReactNode } from "react";

type Identifiable = { id: string };

export const SortableList = <T extends Identifiable>({
	items,
	onMove,
	children,
}: {
	items: T[];
	onMove: (from: number, to: number) => void;
	children: (item: T, index: number) => ReactNode;
}) => {
	const sensors = useSensors(
		useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
		useSensor(KeyboardSensor, {
			coordinateGetter: sortableKeyboardCoordinates,
		}),
	);

	const handleDragEnd = ({ active, over }: DragEndEvent) => {
		if (!over || active.id === over.id) return;

		const from = items.findIndex((item) => item.id === active.id);
		const to = items.findIndex((item) => item.id === over.id);

		if (from !== -1 && to !== -1) onMove(from, to);
	};

	return (
		<DndContext
			sensors={sensors}
			collisionDetection={closestCenter}
			onDragEnd={handleDragEnd}
		>
			<SortableContext items={items} strategy={verticalListSortingStrategy}>
				<div className="grid gap-3">{items.map(children)}</div>
			</SortableContext>
		</DndContext>
	);
};

export const SortableRow = ({
	id,
	children,
	className,
}: {
	id: string;
	children: (handle: ReactNode) => ReactNode;
	className?: string;
}) => {
	const {
		attributes,
		listeners,
		setNodeRef,
		transform,
		transition,
		isDragging,
	} = useSortable({ id });

	const handle = (
		<button
			type="button"
			className="cursor-grab touch-none rounded p-1 text-muted-foreground hover:bg-accent active:cursor-grabbing"
			aria-label="Reorder"
			{...attributes}
			{...listeners}
		>
			<GripVertical className="size-4" />
		</button>
	);

	return (
		<div
			ref={setNodeRef}
			style={{ transform: CSS.Transform.toString(transform), transition }}
			className={cn(isDragging && "relative z-10 opacity-80", className)}
		>
			{children(handle)}
		</div>
	);
};
