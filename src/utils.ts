import { fileURLToPath, pathToFileURL } from "url";

export const toFileURL = (path: string) => (path.startsWith("file://") ? path : pathToFileURL(path).href);

export const toPath = (url: string) => (url.startsWith("file://") ? fileURLToPath(url) : url);

export function removeSearchParams(url: string) {
  return url.split("?")[0] ?? url;
}