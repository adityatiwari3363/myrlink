"use client";

import { useRef, type ComponentProps } from "react";
import { Icon } from "./Icon";

export function SpecificationDisclosure({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: ComponentProps<typeof Icon>["name"];
}) {
  const preview = useRef(false);

  return (
    <details
      className="invoice-specification"
      onPointerEnter={({ pointerType, currentTarget }) => {
        if (pointerType === "mouse" && !currentTarget.open) {
          preview.current = true;
          currentTarget.open = true;
        }
      }}
      onPointerLeave={({ pointerType, currentTarget }) => {
        if (pointerType === "mouse" && preview.current) {
          preview.current = false;
          currentTarget.open = false;
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && event.currentTarget.open) {
          event.preventDefault();
          preview.current = false;
          event.currentTarget.open = false;
        }
      }}
    >
      <summary
        onClick={(event) => {
          // Clicking an open hover preview keeps it open after the pointer leaves.
          if (preview.current && event.detail > 0) event.preventDefault();
          preview.current = false;
        }}
      >
        <span className="invoice-specification-icon">
          <Icon name={icon} />
        </span>
        <span>{label}</span>
        <span className="invoice-specification-chevron" aria-hidden="true" />
      </summary>
      <p>{value}</p>
    </details>
  );
}
