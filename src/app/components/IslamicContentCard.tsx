import { createElement, forwardRef, type HTMLAttributes, type ReactNode } from "react";

type CardElement = "article" | "blockquote" | "div" | "figure" | "section";

type IslamicContentCardProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  as?: CardElement;
  variant?: "compact" | "reading" | "media";
  header?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
};

/** Shared surface anatomy for verified devotional content across readers and lessons. */
export const IslamicContentCard = forwardRef<HTMLElement, IslamicContentCardProps>(function IslamicContentCard(
  { as = "article", variant = "compact", header, footer, children, className, ...props },
  ref,
) {
  return createElement(
    as,
    {
      ...props,
      ref,
      className: ["islamic-content-card", className].filter(Boolean).join(" "),
      "data-content-card": variant,
    },
    header,
    children,
    footer,
  );
});
