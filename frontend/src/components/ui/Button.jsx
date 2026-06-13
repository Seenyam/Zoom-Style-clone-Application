import { createElement } from "react";

const variants = {
  primary: "bg-ocean text-white hover:bg-blue-700",
  dark: "bg-ink text-white hover:bg-slate-800",
  danger: "bg-rose-600 text-white hover:bg-rose-700",
  ghost: "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50",
  subtle: "bg-slate-100 text-slate-700 hover:bg-slate-200"
};

const sizes = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-4 text-sm",
  lg: "h-12 px-5 text-base"
};

export const Button = ({
  as: component = "button",
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}) =>
  createElement(
    component,
    {
      ...props,
      className: `focus-ring inline-flex items-center justify-center gap-2 rounded-md font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${sizes[size]} ${className}`
    },
    children
  );
