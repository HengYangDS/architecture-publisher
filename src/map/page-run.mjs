/**
 * The page a build runs: the run of Archify a plan starts for the model's guide or its generated page, and the
 * page a plan made again replaces. The caller holds the page's state `{ work, stop, replaced, plates }`.
 */
import { telling } from "./archify.mjs";
import { explainerPage } from "./explainer.mjs";
import { guidePage } from "./guide.mjs";

/**
 * Whether two pages carry the same plate numbers, view by view.
 * @param {Readonly<Record<string, string>> | null} left
 * @param {Readonly<Record<string, string>>} right
 */
const sameNumbers = (left, right) =>
  left !== null &&
  Object.keys(left).length === Object.keys(right).length &&
  Object.entries(left).every(([view, number]) => right[view] === number);

/**
 * Whether the page starts again for the plate numbers the plates laid out: once with numbers it has not run with.
 * @param {{ work: Promise<any> | null, plates: Readonly<Record<string, string>> | null }} state
 * @param {Readonly<Record<string, string>>} numbers
 */
export const pageStartsAgain = (state, numbers) =>
  !state.work || !sameNumbers(state.plates, numbers);

/**
 * @param {any} model @param {any} guide
 * @param {{ quality: "showcase" | "standard", repo: string | null, owned: any, deliver?: string,
 *   begun: (start: (started: () => void) => Promise<any>) => Promise<{ work: Promise<any> }>,
 *   state: { work: Promise<any> | null, stop: AbortController | null, replaced: Promise<any>[],
 *     plates: Readonly<Record<string, string>> | null } }} options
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
    state.stop?.abort();
    if (state.work) state.replaced.push(state.work);
    state.stop = new AbortController();
    state.plates = numbers;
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
