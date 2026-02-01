/**
 * A query that returns a result. Dependencies are closed over when the query is created.
 */
export type QueryProcessor<TArgs, TResult> = (args: TArgs) => Promise<TResult>;
