import { navigate } from 'astro:transitions/client';
import { useSearchContext } from 'fumadocs-ui/contexts/search';
import { RootProvider } from 'fumadocs-ui/provider/astro';

const SEARCH_ICON = (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={16}
    height={16}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="size-4 shrink-0"
  >
    <circle cx={11} cy={11} r={8} />
    <path d="m21 21-16.65-16.65" />
  </svg>
);

const VIM_ICON = (
  <svg xmlns="http://www.w3.org/2000/svg" width={10} height={10} viewBox="0 0 16 16" aria-hidden="true">
    <path
      fill="currentColor"
      d="M0 .786C0 .352.336 0 .75 0h5.805c.414 0 .75.352.75.786V3.93c0 .425-.322.772-.724.786v1.38l1.977-1.863A.8.8 0 0 1 8.5 3.93V.786C8.5.352 8.836 0 9.25 0h6c.414 0 .75.352.75.786V3.93a.8.8 0 0 1-.24.576L4.167 15.79a.73.73 0 0 1-.51.21h-1.45a.73.73 0 0 1-.415-.132l-.725-.506a.8.8 0 0 1-.334-.654V4.716C.327 4.706 0 4.358 0 3.93zm1.5 2.358c.406.01.733.358.733.786v10.357l.202.141h.927L14.5 3.588V1.571H10v1.572c.31 0 .589.2.7.505a.81.81 0 0 1-.198.865l-4.17 3.93a.72.72 0 0 1-.807.134a.79.79 0 0 1-.444-.718V3.93c0-.425.322-.771.724-.786V1.572H1.5z"
    />
  </svg>
);

function SearchButtons() {
  const { setOpenSearch } = useSearchContext();
  return (
    <>
      <button
        type="button"
        data-search-full=""
        aria-label="Open Search"
        onClick={() => setOpenSearch(true)}
        className="pointer-events-auto hidden w-60 items-center gap-2 rounded-full border bg-fd-secondary/50 p-1.5 ps-2.5 text-sm text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground md:inline-flex"
      >
        {SEARCH_ICON}
        <span className="flex-1 text-start">Search</span>
        <span className="ms-auto inline-flex items-center gap-0.5">
          <kbd className="rounded-md border bg-fd-background px-1.5">
            <span className="inline-flex items-center gap-0.5 h-6">{VIM_ICON}</span>
          </kbd>
        </span>
      </button>
      <button
        type="button"
        data-search-full=""
        aria-label="Open Search"
        onClick={() => setOpenSearch(true)}
        className="pointer-events-auto inline-flex items-center justify-center rounded-md p-2 text-sm text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground md:hidden"
      >
        {SEARCH_ICON}
      </button>
    </>
  );
}

export function HomeSearch() {
  return (
    <RootProvider
      pathname="/"
      params={{}}
      navigate={navigate}
      theme={{ forcedTheme: 'dark', defaultTheme: 'dark', enableSystem: false }}
      search={{
        options: { type: 'static' },
        hotKey: [{ display: VIM_ICON, key: '/' }],
      }}
    >
      <SearchButtons />
    </RootProvider>
  );
}
