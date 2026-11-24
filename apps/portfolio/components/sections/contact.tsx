import type { Locale } from "@resume/i18n";
import { pickLocale } from "@resume/schemas";
import { ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { DownloadCv } from "~/components/download-cv";
import { Magnetic } from "~/components/ui/magnetic";
import { Marquee } from "~/components/ui/marquee";
import { Reveal } from "~/components/ui/reveal";
import { RevealLines } from "~/components/ui/reveal-lines";
import { getContent } from "~/lib/content";

// Read at module scope: `cacheComponents` treats the clock as dynamic input.
const year = new Date().getFullYear();

// A CV prints "github.com/me"; a page has to link it. Anything already
// absolute — or a mailto — is left alone.
const href = (url: string) => (/^[a-z]+:/i.test(url) ? url : `https://${url}`);

export const Contact = async ({
	locale,
	index,
}: {
	locale: Locale;
	index: string;
}) => {
	const t = await getTranslations({ locale, namespace: "contact" });
	const { site, links, cvUrl } = await getContent(locale);

	const { profile } = site;
	const fullName = [profile.firstName, profile.lastName]
		.filter(Boolean)
		.join(" ");
	// An explicit override wins, so the address people write to can differ from
	// the one printed on a CV sent to a specific employer.
	const email = site.contactEmail || profile.email || "";

	return (
		<footer id="contact" className="scroll-mt-24 border-border border-t">
			<div className="mx-auto w-full max-w-6xl px-5 py-24 sm:px-8 sm:py-32">
				<p className="font-mono text-muted-foreground text-xs uppercase tracking-[0.18em]">
					<span className="text-foreground/30">{index}</span> {t("label")}
				</p>

				<h2 className="mt-6 font-semibold text-[clamp(2.25rem,7vw,5.5rem)] leading-[0.95] tracking-[-0.04em]">
					<RevealLines lines={t.raw("lines") as string[]} />
				</h2>

				<Reveal
					stagger={0.1}
					className="mt-12 flex flex-col gap-10 border-border border-t pt-10 sm:flex-row sm:items-start sm:justify-between"
				>
					<div className="flex flex-col gap-4">
						{Boolean(email) && (
							<Magnetic>
								<a
									href={`mailto:${email}`}
									className="group inline-flex items-center gap-2 font-medium text-xl tracking-[-0.02em] sm:text-2xl"
								>
									{email}
									<ArrowUpRight className="size-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
								</a>
							</Magnetic>
						)}

						<p className="text-muted-foreground text-sm">
							{[pickLocale(profile.location, locale), t("replies")]
								.filter(Boolean)
								.join(" · ")}
						</p>
					</div>

					<div className="flex flex-col items-start gap-5 sm:items-end">
						<ul className="flex flex-wrap gap-x-5 gap-y-2">
							{links.map((link) => (
								<li key={link.id}>
									<a
										href={href(link.url)}
										target="_blank"
										rel="noreferrer"
										className="text-muted-foreground text-sm underline-offset-4 transition-colors hover:text-foreground hover:underline"
									>
										{link.label}
									</a>
								</li>
							))}
						</ul>

						<DownloadCv url={cvUrl} size="default" />
					</div>
				</Reveal>
			</div>

			<div className="border-border border-t">
				<Marquee items={t.raw("marquee") as string[]} />
			</div>

			<div className="border-border border-t">
				<div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-5 py-6 text-muted-foreground text-xs sm:px-8">
					<p>
						© {year} {fullName}
					</p>
				</div>
			</div>
		</footer>
	);
};
