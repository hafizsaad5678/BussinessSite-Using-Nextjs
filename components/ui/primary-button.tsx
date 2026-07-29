import { type ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

type Props = ButtonHTMLAttributes<HTMLButtonElement>;

/**
 * The site's copper-accent action button — previously ~20 files hand-typed
 * the same "bg-secondary hover:bg-copper ..." class string with minor drift
 * in padding/layout. Pass className to override size/layout; twMerge in cn()
 * resolves conflicts in favor of the passed classes.
 */
export const PrimaryButton = forwardRef<HTMLButtonElement, Props>(
  ({ className, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md bg-secondary hover:bg-copper text-foreground hover:text-copper-foreground transition-colors px-5 py-3 text-sm font-medium disabled:opacity-60",
        className,
      )}
      {...props}
    />
  ),
);
PrimaryButton.displayName = "PrimaryButton";
