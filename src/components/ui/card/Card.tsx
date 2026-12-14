import React from "react";
import { twMerge } from "tailwind-merge";

export const CARD_CLASS_NAME =
  "rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/3";

interface CardProps extends React.HTMLAttributes<HTMLElement> {
  as?: "div" | "section";
  children?: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({
  as: Tag = "div",
  className,
  children,
  ...rest
}) => (
  <Tag className={twMerge(CARD_CLASS_NAME, className)} {...rest}>
    {children}
  </Tag>
);
