import type { ComponentProps } from "react";
import { Link } from "@/i18n/navigation";

const variants = {
  primary: "bg-accent text-on-accent not-disabled:hover:bg-text",
  brand: "bg-brand text-on-brand not-disabled:hover:bg-accent not-disabled:hover:text-on-accent",
  outline: "border-2 border-border text-text not-disabled:hover:bg-surface",
};
type Variant = keyof typeof variants;

const classes = (variant: Variant, className = "") =>
  `inline-flex min-h-[var(--tap-target)] items-center justify-center gap-2 rounded-full px-6 font-semibold transition not-disabled:hover:shadow-md not-disabled:active:scale-[0.97] motion-safe:not-disabled:hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`;

export function Button({
  variant = "primary",
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & { variant?: Variant }) {
  return <button type={type} className={classes(variant, className)} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={classes(variant, className)} {...props} />;
}
