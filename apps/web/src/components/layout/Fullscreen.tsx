import type { ComponentProps } from "react";

export function Fullscreen({ style, ...rest }: ComponentProps<"div">) {
  return (
    <div
      {...rest}
      style={{
        position: "fixed",
        inset: 0,
        overflow: "hidden",
        ...style,
      }}
    />
  );
}
