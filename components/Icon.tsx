export function Icon({
  name,
  className = "",
}: {
  name:
    | "phone"
    | "mail"
    | "location"
    | "camera"
    | "clock"
    | "image"
    | "code"
    | "invoice"
    | "arrow"
    | "check"
    | "layers"
    | "moon"
    | "sun"
    | "globe"
    | "play"
    | "pause";
  className?: string;
}) {
  const paths = {
    moon: "M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z",
    sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-6v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
    globe:
      "M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18Zm0 0a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z",
    play: "m9 5 11 7-11 7V5Z",
    pause: "M8 5v14M16 5v14",
    phone:
      "M7 3H4a1 1 0 0 0-1 1c0 9.4 7.6 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2a13 13 0 0 1-7-7l2-2-2-5Z",
    mail: "M3 5h18v14H3V5Zm0 1 9 7 9-7",
    location:
      "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
    camera: "M3 5h15l3 8-14 5L3 5Zm9 12v4m-4 0h8M7 8h9",
    clock: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l3 2",
    image: "M3 5h18v14H3V5Zm0 12 5-5 4 4 4-4 5 5M8.5 8.5h.01",
    code: "m8 7-5 5 5 5m8-10 5 5-5 5m-3-13-2 16",
    invoice: "M6 3h12v18l-3-2-3 2-3-2-3 2V3Zm3 5h6m-6 4h6",
    arrow: "M5 12h14m-5-5 5 5-5 5",
    check: "m5 12 4 4L19 6",
    layers: "m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5",
  };
  // The key is a closed TypeScript union with no user input.
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* eslint-disable-next-line security/detect-object-injection */}
      <path d={paths[name]} />
    </svg>
  );
}
