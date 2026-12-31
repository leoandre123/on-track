/*

import type { CSSProperties, ComponentProps } from "react";

type Props = ComponentProps<"div"> & {
  direction?: CSSProperties["flexDirection"];
  gap?: CSSProperties["gap"];
  align?: CSSProperties["alignItems"];
  justify?: CSSProperties["justifyContent"];
  wrap?: boolean;
};

export function Flex({
  direction,
  gap,
  align,
  justify,
  wrap,
  style,
  ...rest
}: Props) {
  return (
    <div
      {...rest}
      style={{
        display: "flex",
        flexDirection: direction,
        gap,
        alignItems: align,
        justifyContent: justify,
        flexWrap: wrap ? "wrap" : undefined,
        ...style,
      }}
    />
  );
}

export const Stack = (props: Omit<Props, "direction">) => (
  <Flex direction="column" {...props} />
);
export const Group = (props: Omit<Props, "direction">) => (
  <Flex direction="row" align="center" {...props} />
);
export const Center = (props: Omit<Props, "justify" | "align">) => (
  <Flex justify="center" align="center" {...props} />
);
*/
