"use client";

import { useEffect, useState } from "react";

const formatter = new Intl.DateTimeFormat("en-GB", {
	timeZone: "Europe/Oslo",
	hour: "2-digit",
	minute: "2-digit",
	second: "2-digit",
});

/**
 * The time where he actually is. Rendered empty on the server and filled on
 * mount — a clock is the one thing that cannot survive hydration.
 */
export const LocalTime = () => {
	const [time, setTime] = useState<string>();

	useEffect(() => {
		const tick = () => setTime(formatter.format(new Date()));

		tick();

		const id = setInterval(tick, 1000);

		return () => clearInterval(id);
	}, []);

	return (
		<span className="font-mono text-muted-foreground text-xs tabular-nums">
			Oslo <span className="text-foreground">{time ?? "--:--:--"}</span>
		</span>
	);
};
