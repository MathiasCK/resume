"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, Suspense, useState } from "react";
import { Button } from "~/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Skeleton } from "~/components/ui/skeleton";
import { signIn } from "~/lib/auth-client";

export const SignInFormSkeleton = () => (
	<Skeleton className="h-72 w-full max-w-sm" />
);

const UnsuspendedSignInForm = () => {
	const router = useRouter();
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [pending, setPending] = useState(false);

	const handleSubmit = async (event: FormEvent) => {
		event.preventDefault();
		setPending(true);
		setError(null);

		const { error: signInError } = await signIn.email({ email, password });

		if (signInError) {
			setError(signInError.message ?? "Could not sign in");
			setPending(false);

			return;
		}

		router.push("/");
		router.refresh();
	};

	return (
		<Card className="w-full max-w-sm">
			<CardHeader>
				<CardTitle>Sign in</CardTitle>
				<CardDescription>
					Accounts are created from the command line — there is no sign-up.
				</CardDescription>
			</CardHeader>
			<CardContent>
				<form onSubmit={handleSubmit} className="grid gap-4">
					<div className="grid gap-1.5">
						<Label htmlFor="email">Email</Label>
						<Input
							id="email"
							type="email"
							autoComplete="email"
							required
							value={email}
							onChange={(event) => setEmail(event.target.value)}
						/>
					</div>

					<div className="grid gap-1.5">
						<Label htmlFor="password">Password</Label>
						<Input
							id="password"
							type="password"
							autoComplete="current-password"
							required
							value={password}
							onChange={(event) => setPassword(event.target.value)}
						/>
					</div>

					{error && <p className="text-destructive text-sm">{error}</p>}

					<Button type="submit" disabled={pending}>
						{pending && <Loader2 className="size-4 animate-spin" />}
						Sign in
					</Button>
				</form>
			</CardContent>
		</Card>
	);
};

export const SignInForm: typeof UnsuspendedSignInForm = () => (
	<Suspense fallback={<SignInFormSkeleton />}>
		<UnsuspendedSignInForm />
	</Suspense>
);
