export function Icon({ name, size = 20 }: { name: "bag" | "search" | "arrow" | "close" | "truck" | "return" | "check" | "leaf" | "plus" | "minus"; size?: number }) {
  const paths = {
    bag: <><path d="M5 7h14l1 14H4L5 7Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
    search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></>,
    arrow: <><path d="M4 12h16m-6-6 6 6-6 6" /></>,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    truck: <><path d="M2 5h12v12H2zM14 9h4l4 4v4h-8" /><circle cx="6" cy="18" r="2" /><circle cx="18" cy="18" r="2" /></>,
    return: <><path d="m8 3-5 5 5 5M3 8h11a7 7 0 0 1 0 14h-3" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    leaf: <><path d="M20 3C10 2 3 6 4 13c1 7 11 8 14 1 2-4 0-7 2-11ZM4 21l10-12" /></>,
    plus: <path d="M12 5v14M5 12h14" />,
    minus: <path d="M5 12h14" />,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
