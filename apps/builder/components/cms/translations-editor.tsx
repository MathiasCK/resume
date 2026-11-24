"use client";

import {
	defaultLocale,
	LOCALE_LABELS,
	LOCALES,
	type Locale,
} from "@resume/i18n";
import { Button } from "@resume/ui/button";
import { Input } from "@resume/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@resume/ui/tabs";
import { Textarea } from "@resume/ui/textarea";
import { Search, Trash2 } from "lucide-react";
import { useMemo, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { rpc } from "#rpc";
import type { MessageEntry } from "~/data/routes/messages.router";

/** Long copy gets a textarea; a nav label doesn't need one. */
const isLong = (key: string, value: string) =>
	value.length > 60 || /paragraph|intro|description|summary|blurb/i.test(key);

const ValueField = ({
	locale,
	messageKey,
	initialValue,
	placeholder,
}: {
	locale: Locale;
	messageKey: string;
	initialValue: string;
	placeholder?: string;
}) => {
	const [value, setValue] = useState(initialValue);
	const saved = useRef(initialValue);
	const [pending, start] = useTransition();

	// Saving on blur rather than on a debounce: this is prose, and a save per
	// keystroke would mean a revalidation per keystroke on the site too.
	const onBlur = () => {
		if (value === saved.current) return;

		start(async () => {
			try {
				await rpc.messages.upsert({ locale, key: messageKey, value });
				saved.current = value;
				toast.success("Saved");
			} catch {
				toast.error("Could not save");
				setValue(saved.current);
			}
		});
	};

	const props = {
		value,
		disabled: pending,
		placeholder,
		onBlur,
		onChange: (
			event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
		) => setValue(event.target.value),
	};

	return isLong(messageKey, initialValue) ? (
		<Textarea rows={3} {...props} />
	) : (
		<Input {...props} />
	);
};

const KeyField = ({
	messageKey,
	onRenamed,
}: {
	messageKey: string;
	onRenamed: (next: string) => void;
}) => {
	const [value, setValue] = useState(messageKey);
	const saved = useRef(messageKey);
	const [pending, start] = useTransition();

	const onBlur = () => {
		const next = value.trim();

		if (!next || next === saved.current) {
			setValue(saved.current);

			return;
		}

		start(async () => {
			try {
				await rpc.messages.renameKey({ oldKey: saved.current, newKey: next });
				saved.current = next;
				onRenamed(next);
				toast.success("Key renamed");
			} catch {
				toast.error("Could not rename the key");
				setValue(saved.current);
			}
		});
	};

	return (
		<Input
			className="font-mono text-xs md:w-72 md:shrink-0"
			value={value}
			disabled={pending}
			onChange={(event) => setValue(event.target.value)}
			onBlur={onBlur}
		/>
	);
};

const sortByKey = (entries: MessageEntry[]) =>
	[...entries].sort((a, b) => a.key.localeCompare(b.key));

export const TranslationsEditor = ({
	entries,
}: {
	entries: MessageEntry[];
}) => {
	const [rows, setRows] = useState(entries);
	const [query, setQuery] = useState("");
	const [newKey, setNewKey] = useState("");
	const [newValue, setNewValue] = useState("");

	// The catalog runs to a couple of hundred keys, so the filter does the work
	// a grouped tree would otherwise have to.
	const visible = useMemo(() => {
		const needle = query.trim().toLowerCase();

		if (!needle) return rows;

		return rows.filter(
			(row) =>
				row.key.toLowerCase().includes(needle) ||
				Object.values(row.values).some((value) =>
					value?.toLowerCase().includes(needle),
				),
		);
	}, [rows, query]);

	const addKey = async () => {
		const key = newKey.trim();

		if (!key) return;

		if (rows.some((row) => row.key === key)) {
			toast.error("That key already exists");

			return;
		}

		try {
			await rpc.messages.upsert({
				locale: defaultLocale,
				key,
				value: newValue,
			});
			setRows((current) =>
				sortByKey([...current, { key, values: { [defaultLocale]: newValue } }]),
			);
			setNewKey("");
			setNewValue("");
			toast.success("Key added");
		} catch {
			toast.error("Could not add the key");
		}
	};

	const removeKey = async (key: string) => {
		try {
			await rpc.messages.deleteKey(key);
			setRows((current) => current.filter((row) => row.key !== key));
			toast.success("Key removed");
		} catch {
			toast.error("Could not remove the key");
		}
	};

	const renameLocally = (oldKey: string, next: string) =>
		setRows((current) =>
			sortByKey(
				current.map((row) =>
					row.key === oldKey ? { ...row, key: next } : row,
				),
			),
		);

	return (
		<div className="grid gap-5">
			<div className="relative">
				<Search className="-translate-y-1/2 absolute top-1/2 left-3 size-4 text-muted-foreground" />
				<Input
					className="pl-9"
					placeholder="Filter by key or text…"
					value={query}
					onChange={(event) => setQuery(event.target.value)}
				/>
			</div>

			<div className="flex flex-col gap-2 rounded-lg border p-3 md:flex-row">
				<Input
					className="font-mono text-xs md:max-w-72"
					placeholder="hero.lines.3"
					value={newKey}
					onChange={(event) => setNewKey(event.target.value)}
				/>
				<Input
					placeholder="English value"
					value={newValue}
					onChange={(event) => setNewValue(event.target.value)}
				/>
				<Button
					className="md:w-auto"
					onClick={addKey}
					disabled={!newKey.trim()}
				>
					Add key
				</Button>
			</div>

			<Tabs defaultValue={defaultLocale}>
				<TabsList>
					{LOCALES.map((locale) => (
						<TabsTrigger key={locale} value={locale}>
							{LOCALE_LABELS[locale].name}
						</TabsTrigger>
					))}
				</TabsList>

				{LOCALES.map((locale) => (
					<TabsContent key={locale} value={locale} className="grid gap-3 pt-2">
						{visible.map((row) => (
							<div
								key={row.key}
								className="flex flex-col gap-2 rounded-lg border p-3 md:flex-row md:items-start"
							>
								{locale === defaultLocale ? (
									<KeyField
										messageKey={row.key}
										onRenamed={(next) => renameLocally(row.key, next)}
									/>
								) : (
									<code className="truncate pt-2 text-muted-foreground text-xs md:w-72 md:shrink-0">
										{row.key}
									</code>
								)}

								<div className="grid flex-1 gap-1.5">
									{locale !== defaultLocale && (
										// The English text is right there to translate from,
										// rather than a tab away.
										<p className="rounded-md bg-muted/60 px-3 py-2 text-muted-foreground text-xs">
											{row.values[defaultLocale] || "—"}
										</p>
									)}

									<ValueField
										key={`${locale}:${row.key}`}
										locale={locale}
										messageKey={row.key}
										initialValue={row.values[locale] ?? ""}
										placeholder={
											locale === defaultLocale
												? undefined
												: row.values[defaultLocale]
										}
									/>
								</div>

								<Button
									variant="ghost"
									size="icon"
									aria-label={`Remove ${row.key}`}
									onClick={() => removeKey(row.key)}
								>
									<Trash2 className="size-4" />
								</Button>
							</div>
						))}

						{visible.length === 0 && (
							<p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground text-sm">
								{rows.length
									? "Nothing matches that filter."
									: "The catalog is empty — run bun run seed-cms to import the site's copy."}
							</p>
						)}
					</TabsContent>
				))}
			</Tabs>
		</div>
	);
};
