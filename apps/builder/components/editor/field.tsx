"use client";

import { Input } from "@resume/ui/input";
import { Label } from "@resume/ui/label";
import { Textarea } from "@resume/ui/textarea";
import { cn } from "@resume/utils";
import type { ComponentProps, ReactNode } from "react";
import { useId } from "react";

type FieldProps = {
	label: string;
	hint?: ReactNode;
	className?: string;
};

export const TextField = ({
	label,
	hint,
	className,
	...props
}: FieldProps & ComponentProps<typeof Input>) => {
	const id = useId();

	return (
		<div className={cn("grid gap-1.5", className)}>
			<div className="flex items-center justify-between gap-2">
				<Label htmlFor={id}>{label}</Label>
				{hint}
			</div>
			<Input id={id} {...props} />
		</div>
	);
};

export const TextAreaField = ({
	label,
	hint,
	className,
	...props
}: FieldProps & ComponentProps<typeof Textarea>) => {
	const id = useId();

	return (
		<div className={cn("grid gap-1.5", className)}>
			<div className="flex items-center justify-between gap-2">
				<Label htmlFor={id}>{label}</Label>
				{hint}
			</div>
			<Textarea id={id} {...props} />
		</div>
	);
};

/** Month inputs keep the "YYYY-MM" strings the templates format. */
export const MonthField = (
	props: FieldProps & ComponentProps<typeof Input>,
) => <TextField type="month" {...props} />;
