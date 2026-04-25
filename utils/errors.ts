export const SUPABASE_TIMEOUT_MS = 20000;
export const UPLOAD_TIMEOUT_MS = 120000; // 2 minutes for media uploads

export function withTimeout<T>(
  promise: PromiseLike<T>,
  timeoutMs: number,
  operation: string,
): Promise<T> {
  return Promise.race([
    Promise.resolve(promise),
    new Promise<T>((_, reject) =>
      setTimeout(
        () =>
          reject(
            new Error(`${operation} timed out after ${timeoutMs / 1000}s`),
          ),
        timeoutMs,
      ),
    ),
  ]);
}
