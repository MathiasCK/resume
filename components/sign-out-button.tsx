"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "~/components/ui/button";
import { signOut } from "~/lib/auth-client";

export const SignOutButton = () => {
	const router = useRouter();

	return (
		<Button
			type="button"
			size="icon"
			variant="ghost"
			aria-label="Sign out"
			onClick={() =>
				signOut({
					fetchOptions: { onSuccess: () => router.push("/sign-in") },
				})
			}
		>
			<LogOut className="size-4" />
		</Button>
	);
};
