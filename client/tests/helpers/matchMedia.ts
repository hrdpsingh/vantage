import { vi } from "vitest";

type MatchMediaPredicate = (query: string) => boolean;
type MediaQueryChangeListener = (event: MediaQueryListEvent) => void;

interface TrackedMediaQueryList {
  mediaQueryList: MediaQueryList;
  query: string;
  lastMatches: boolean;
  listeners: Set<EventListenerOrEventListenerObject>;
  legacyListeners: Set<MediaQueryChangeListener>;
}

export interface MatchMediaController {
  matchMedia: typeof window.matchMedia;
  setMatches: (nextMatches: MatchMediaPredicate) => void;
}

function createMediaQueryListEvent(query: string, matches: boolean): MediaQueryListEvent {
  return Object.assign(new Event("change"), {
    matches,
    media: query,
  }) as MediaQueryListEvent;
}

export function createMatchMediaController(
  initialMatches: MatchMediaPredicate = () => false,
): MatchMediaController {
  let currentMatches = initialMatches;
  const trackedLists: TrackedMediaQueryList[] = [];

  const matchMedia = vi.fn((query: string): MediaQueryList => {
    const listeners = new Set<EventListenerOrEventListenerObject>();
    const legacyListeners = new Set<MediaQueryChangeListener>();

    const mediaQueryList: MediaQueryList = {
      get matches() {
        return currentMatches(query);
      },
      media: query,
      onchange: null,
      addListener: vi.fn((listener: MediaQueryChangeListener | null) => {
        if (listener) {
          legacyListeners.add(listener);
        }
      }),
      removeListener: vi.fn((listener: MediaQueryChangeListener | null) => {
        if (listener) {
          legacyListeners.delete(listener);
        }
      }),
      addEventListener: vi.fn(
        (type: string, listener: EventListenerOrEventListenerObject | null) => {
          if (type === "change" && listener) {
            listeners.add(listener);
          }
        },
      ),
      removeEventListener: vi.fn(
        (type: string, listener: EventListenerOrEventListenerObject | null) => {
          if (type === "change" && listener) {
            listeners.delete(listener);
          }
        },
      ),
      dispatchEvent: vi.fn((event: Event) => {
        if (event.type === "change") {
          const mediaEvent = event as MediaQueryListEvent;
          mediaQueryList.onchange?.call(mediaQueryList, mediaEvent);

          for (const listener of [...listeners]) {
            if (typeof listener === "function") {
              listener.call(mediaQueryList, mediaEvent);
            } else {
              listener.handleEvent(mediaEvent);
            }
          }

          for (const listener of [...legacyListeners]) {
            listener.call(mediaQueryList, mediaEvent);
          }
        }

        return true;
      }),
    };

    trackedLists.push({
      mediaQueryList,
      query,
      lastMatches: currentMatches(query),
      listeners,
      legacyListeners,
    });

    return mediaQueryList;
  });

  function setMatches(nextMatches: MatchMediaPredicate) {
    currentMatches = nextMatches;

    for (const entry of trackedLists) {
      const matches = currentMatches(entry.query);
      if (matches === entry.lastMatches) {
        continue;
      }

      entry.lastMatches = matches;
      entry.mediaQueryList.dispatchEvent(createMediaQueryListEvent(entry.query, matches));
    }
  }

  return { matchMedia, setMatches };
}

export function createMatchMedia(
  matches: MatchMediaPredicate = () => false,
): typeof window.matchMedia {
  return createMatchMediaController(matches).matchMedia;
}
