import { pathToFileURL } from "node:url";
import SiteConfig from "../site.config.ts";

const INDEXNOW_KEY = "55623e92351691fb5b50f212fa4929b9";
const MAX_URLS = 10_000;
const endpoint = "https://api.indexnow.org/indexnow";

export function createIndexNowPayload(inputs: string[]) {
  const site = new URL(SiteConfig.siteUrl);
  const urls = inputs.map((input) => {
    let url: URL;
    try {
      url = input.startsWith("/") ? new URL(input, site) : new URL(input);
    } catch {
      throw new Error(`Use a canonical ${site.host} URL or a path beginning with /: ${input}`);
    }
    if (url.origin !== site.origin || url.username || url.password || url.search || url.hash) {
      throw new Error(`Use a canonical ${site.host} URL without credentials, query, or fragment: ${input}`);
    }
    return url.href;
  });
  const urlList = [...new Set(urls)];
  if (!urlList.length || urlList.length > MAX_URLS) {
    throw new Error(`Provide at least one changed URL and at most ${MAX_URLS} per batch.`);
  }
  return {
    host: site.host,
    key: INDEXNOW_KEY,
    keyLocation: new URL(`/${INDEXNOW_KEY}.txt`, site).href,
    urlList,
  };
}

export async function submitIndexNow(
  payload: ReturnType<typeof createIndexNowPayload>,
  request: typeof fetch = fetch,
): Promise<number> {
  const keyFile = await request(payload.keyLocation, {
    redirect: "error",
    signal: AbortSignal.timeout(10_000),
  });
  if (keyFile.status !== 200 || (await keyFile.text()).trim() !== payload.key) {
    throw new Error(`IndexNow key file is not live or does not match (${keyFile.status}). Deploy it before submitting URLs.`);
  }

  const response = await request(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
    redirect: "error",
    signal: AbortSignal.timeout(15_000),
  });
  if (response.status !== 200 && response.status !== 202) {
    throw new Error(`IndexNow returned HTTP ${response.status}.`);
  }
  return response.status;
}

async function main(args: string[]) {
  if (args.includes("--help")) {
    console.log("Usage: npm run indexnow -- [--dry-run] /changed-path/ [https://www.jessieonroad.com/another-path/]");
    return;
  }

  const payload = createIndexNowPayload(args.filter((arg) => arg !== "--dry-run"));
  if (args.includes("--dry-run")) {
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  const status = await submitIndexNow(payload);
  const result = status === 202 ? "key verification pending" : "accepted";
  console.log(`IndexNow ${result} (HTTP ${status}) for ${payload.urlList.length} URL(s).`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((error: Error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
