/**
 * The page a build runs: the run of Archify the planned views start for the model's guide or its generated page. The
 * caller holds the page's state `{ work, stop }`.
 */
import { telling } from "./archify.mjs";
import { explainerPage } from "./explainer.mjs";
import { guidePage } from "./guide.mjs";

/**
 * @param {any} model @param {any} guide
 * @param {{ quality: "showcase" | "standard", repo: string | null, owned: any, deliver?: string,
 *   begun: (start: (started: () => void) => Promise<any>) => Promise<{ work: Promise<any> }>,
 *   state: { work: Promise<any> | null, stop: AbortController | null } }} options
 * @returns {(planned: any[], numbers: Readonly<Record<string, string>>) => Promise<void>}
 */
export function pageRunner(model, guide, { quality, repo, owned, deliver, begun, state }) {
  const pageOf = (planned, numbers, signal) => (started) =>
    telling(started, signal, () =>
      guide
        ? guidePage(model, guide, { quality, repo, deliver, views: planned, plates: numbers })
        : explainerPage(model, planned, { quality, owned, deliver, plates: numbers }),
    );
  return async (planned, numbers) => {
    state.stop = new AbortController();
    state.work = (await begun(pageOf(planned, numbers, state.stop.signal))).work;
  };
}

/**
 * Start a page and wait until its first run of Archify has begun, or until the page is done without one: the work
 * that follows holds this process, and Archify's run goes on beside it in a process of its own.
 * @param {(started: () => void) => Promise<any>} start
 */
export async function begun(start) {
  /** @type {() => void} */
  let started = () => {};
  const running = new Promise((resolve) => {
    started = () => resolve(undefined);
  });
  const work = start(started);
  work.catch(() => {});
  await Promise.race([
    running,
    work.then(
      () => {},
      () => {},
    ),
  ]);
  // Held in an object: an async function that returned the promise itself would wait for it.
  return { work };
}
