import { TextInput } from "@mantine/core";
import { formatLatLon, parseLatLon, type LonLat } from "@on-track/shared";
import { useState, useEffect } from "react";

type Props = {
  value?: LonLat | null;
  onChange: (value: LonLat) => void;
};

export function CoordInput({ value, onChange }: Props) {
  const [text, setText] = useState(value ? formatLatLon(value) : "");
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) setText(value ? formatLatLon(value) : "");
  }, [value?.[0], value?.[1], focused]);

  const parsed = parseLatLon(text);
  const invalid = text.trim() !== "" && parsed === null;

  return (
    <TextInput
      label="Coordinates"
      placeholder="59.85856, 17.63893"
      value={text}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onChange={(e) => {
        const t = e.currentTarget.value;
        setText(t);
        const p = parseLatLon(t);
        if (p) onChange(p); // only valid coordinates reach the step
      }}
      error={!focused && invalid ? "Expected “lat, lon”" : undefined}
    />
  );
}
