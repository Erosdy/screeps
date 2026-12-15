import { inflateSync } from "node:zlib";

const GZIP_PREFIX = "gz:";

/** Le serveur compresse parfois ses réponses et messages : `gz:` suivi de zlib en base64. */
export const decodeScreepsPayload = (payload: string): string => {
  if (!payload.startsWith(GZIP_PREFIX)) {
    return payload;
  }
  return inflateSync(Buffer.from(payload.slice(GZIP_PREFIX.length), "base64")).toString("utf8");
};
