import { Fragment, type CSSProperties } from "react";
import "./StageLights.css";

type Light = {
  x: string;
  c: string;
  from: string;
  to: string;
  dur: string;
  on: string;
};

const LIGHTS: Light[] = [
  { x: "12%", c: "--c2", from: "-28deg", to: "22deg", dur: "5.5s", on: ".2s" },
  { x: "28%", c: "--c3", from: "30deg", to: "-18deg", dur: "4.2s", on: ".7s" },
  { x: "50%", c: "--c1", from: "-12deg", to: "12deg", dur: "6.5s", on: "1.3s" },
  { x: "72%", c: "--c3", from: "-30deg", to: "18deg", dur: "4.6s", on: ".9s" },
  { x: "88%", c: "--c2", from: "26deg", to: "-24deg", dur: "5.8s", on: ".4s" },
  { x: "40%", c: "--c4", from: "22deg", to: "-34deg", dur: "7.4s", on: "2.0s" },
  { x: "60%", c: "--c4", from: "-22deg", to: "34deg", dur: "7.0s", on: "2.2s" },
];

const lightStyle = (l: Light) =>
  ({
    "--x": l.x,
    "--c": `var(${l.c})`,
    "--from": l.from,
    "--to": l.to,
    "--dur": l.dur,
    "--on": l.on,
  }) as CSSProperties;

type Props = {
  pools?: boolean;
  strength?: number; // 0–1, brightness of the lights
  dim?: number; // 0–1, how dark the room gets
};

export default function StageLights({
  pools = true,
  strength = 1,
  dim = 0.45,
}: Props) {
  return (
    <>
      <div
        className="sl-dim"
        aria-hidden="true"
        style={{ "--dim": dim } as CSSProperties}
      />
      <div
        className="stage-lights"
        aria-hidden="true"
        style={{ opacity: strength }}>
        <div className="sl-haze" />
        {LIGHTS.map((l, i) => (
          <Fragment key={i}>
            <div className="sl-beam" style={lightStyle(l)} />
            {pools && <div className="sl-pool" style={lightStyle(l)} />}
            <div className="sl-lamp" style={lightStyle(l)} />
          </Fragment>
        ))}
      </div>
    </>
  );
}
