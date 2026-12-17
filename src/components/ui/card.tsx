import type { ComponentProps } from "react";

export function Card({ className = "", ...props }: ComponentProps<"div">) {
  return <div className={`overflow-hidden rounded-lg bg-surface ${className}`} {...props} />;
}
