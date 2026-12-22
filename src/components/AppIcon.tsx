export function AppIcon({ name, size = 20 }: { name: string; size?: number }) {
  const shared = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  if (name === "home") {
    return <svg {...shared}><path d="m3 10 9-7 9 7" /><path d="M5 9v12h14V9M9 21v-7h6v7" /></svg>;
  }
  if (name === "search") {
    return <svg {...shared}><circle cx="10.8" cy="10.8" r="7" /><path d="m16 16 4.5 4.5" /></svg>;
  }
  if (name === "filter") {
    return <svg {...shared}><path d="M4 5h16l-6.5 7.5v5L10.5 20v-7.5L4 5Z" /></svg>;
  }
  if (name === "pin") {
    return <svg {...shared}><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></svg>;
  }
  if (name === "camera") {
    return <svg {...shared}><path d="M14 5h-4L8.5 7H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3.5L14 5Z" /><circle cx="12" cy="13" r="3" /></svg>;
  }
  if (name === "compass") {
    return <svg {...shared}><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8 4.8-2.2Z" /></svg>;
  }
  if (name === "close") {
    return <svg {...shared}><path d="m18 6-12 12M6 6l12 12" /></svg>;
  }
  if (name === "upload") {
    return <svg {...shared}><path d="M12 16V4m0 0L7 9m5-5 5 5" /><path d="M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" /></svg>;
  }
  if (name === "user") {
    return <svg {...shared}><circle cx="12" cy="8" r="3.5" /><path d="M5 20a7 7 0 0 1 14 0" /></svg>;
  }
  return <svg {...shared}><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
}
