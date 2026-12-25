type Range = { start: number; end: number } | "whole" | "outside";

/** One range of bytes, both ends included. Several at once or a broken header mean the whole file, as RFC 9110 allows. */
function parseRange(header: string | null, size: number): Range {
  const [, first, last] = /^bytes=(\d*)-(\d*)$/.exec(header ?? "") ?? [];
  if (!first && !last) return "whole";
  if (!first) {
    const start = Math.max(0, size - Number(last));
    return start < size ? { start, end: size - 1 } : "outside";
  }
  const start = Number(first);
  if (last && Number(last) < start) return "whole";
  return start < size ? { start, end: last ? Math.min(Number(last), size - 1) : size - 1 } : "outside";
}

/**
 * Workers static assets always answer with the whole file, and Safari plays a video only from a server that can send parts.
 * The films weigh less than half a megabyte, so a part is cut from the file in memory.
 */
export async function withRanges(request: Request, file: Response): Promise<Response> {
  if (file.status !== 200) return file;
  const headers = new Headers(file.headers);
  headers.set("accept-ranges", "bytes");

  const version = request.headers.get("if-range");
  const partial = request.method === "GET" && request.headers.has("range") && (!version || version === file.headers.get("etag"));
  if (!partial) return new Response(file.body, { headers });

  const bytes = await file.arrayBuffer();
  const range = parseRange(request.headers.get("range"), bytes.byteLength);
  if (range === "whole") return new Response(bytes, { headers });
  if (range === "outside") {
    return new Response(null, { status: 416, headers: { "accept-ranges": "bytes", "content-range": `bytes */${bytes.byteLength}` } });
  }
  const part = bytes.slice(range.start, range.end + 1);
  headers.set("content-length", String(part.byteLength));
  headers.set("content-range", `bytes ${range.start}-${range.end}/${bytes.byteLength}`);
  return new Response(part, { status: 206, headers });
}
