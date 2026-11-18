/**
 * Await a promise without a try/catch block: returns `[data, null]` or
 * `[null, error]`, so a fallible boundary reads as a normal early return.
 */
export const tryCatch = async <T, E = Error>(
	promiseOrFn: Promise<T> | (() => T | Promise<T>),
	options?: {
		onSuccess?: (data: T) => void;
		onError?: (error: E) => void;
		onSettled?: () => void;
	},
): Promise<readonly [T, null] | readonly [null, E]> => {
	try {
		const data = await (typeof promiseOrFn === "function"
			? promiseOrFn()
			: promiseOrFn);

		options?.onSuccess?.(data);

		return [data, null] as const;
	} catch (error) {
		options?.onError?.(error as E);

		return [null, error as E] as const;
	} finally {
		options?.onSettled?.();
	}
};
