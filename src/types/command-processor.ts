/**
 * A command processor that accepts only the payload.
 * Dependencies are closed over when the command is created.
 */
export type CommandProcessor<TPayload> = (payload: TPayload) => Promise<void>;
