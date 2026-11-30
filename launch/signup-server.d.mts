import type { IncomingMessage, ServerResponse } from "node:http";

export function createLaunchSignupHandler(options: {
  origin?: string;
  subscribe: (email: string) => string | null | Promise<string | null>;
  trustProxy?: boolean;
  path?: string;
}): (request: IncomingMessage, response: ServerResponse, next?: () => void) => Promise<void>;
