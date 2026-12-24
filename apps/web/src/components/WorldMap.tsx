import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  Line,
  ZoomableGroup,
  useZoomPanContext,
} from "react-simple-maps";
import { useEffect, useState } from "react";
import countriesUrl from "../assets/maps/world-countries.json?url";
import lakesUrl from "../assets/maps/world-lakes.json?url";
import riversUrl from "../assets/maps/world-rivers.json?url";
import type { LonLat } from "../../../../packages/shared/src/geo";

const WATER = "#9cc8ec";

type MapMarker = {
  coords: LonLat;
  text?: string;
  color?: string;
};

type Props = {
  center?: LonLat;
  zoom?: number;
  markers?: MapMarker[];
  route?: [LonLat, LonLat];
  interactable?: boolean;
};

export function WorldMap({
  center = [0, 20],
  zoom = 1,
  markers = [],
  interactable,
  route,
}: Props) {
  const [view, setView] = useState({ center, zoom });
  useEffect(() => {
    setView({ center, zoom });
  }, [center[0], center[1], zoom]);

  return (
    <ComposableMap projection="geoMercator" style={{ background: WATER }}>
      <ZoomableGroup
        center={view.center}
        zoom={view.zoom}
        maxZoom={64}
        filterZoomEvent={() => interactable ?? false}
        onMoveEnd={({ coordinates, zoom }) =>
          setView((v) => ({
            center: coordinates ?? v.center,
            zoom: zoom ?? v.zoom,
          }))
        }
      >
        <Layer url={countriesUrl} fill="#e8e1d1" stroke="#b8ad95" />
        <Rivers zoom={view.zoom} />
        <Layer url={lakesUrl} fill={WATER} />
        {route && (
          <Line from={route[0]} to={route[1]} stroke="#d33" strokeWidth={2} />
        )}
        <Markers markers={markers} />
      </ZoomableGroup>
    </ComposableMap>
  );
}

// Natural Earth ranks rivers 1 (largest) to 12 (smallest).
// Show only the big ones zoomed out and add smaller ones as you zoom in.
// In a Europe-sized view: rank ≤5 is Danube, Rhine, Seine, Elbe, Loire,
// Vistula…; ≤7 adds Po, Rhône, Thames, Tisza…; ranks 10–12 are ~300
// small rivers from the Europe supplement.
function maxRiverRank(zoom: number) {
  if (zoom < 2) return 0;
  if (zoom < 3) return 3; // whole world
  if (zoom < 6) return 5; // continent
  if (zoom < 12) return 7; // country
  if (zoom < 24) return 9; // region
  return 12; // close-up
}

function riverWidth(rank: number) {
  if (rank <= 3) return 0.6;
  return 0.4;
}

function Rivers({ zoom }: { zoom: number }) {
  const maxRank = maxRiverRank(zoom);
  return (
    <Geographies
      geography={riversUrl}
      fill="none"
      stroke={WATER}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {({ geographies }) =>
        geographies
          .filter((g) => Number(g.properties?.rank) <= maxRank)
          .map((g) => (
            <Geography
              key={g.rsmKey}
              geography={g}
              strokeWidth={riverWidth(Number(g.properties?.rank))}
              vectorEffect="non-scaling-stroke"
            />
          ))
      }
    </Geographies>
  );
}

function Layer({
  url,
  ...style
}: {
  url: string;
  fill: string;
  stroke?: string;
}) {
  return (
    <Geographies geography={url} {...style} strokeWidth={1}>
      {({ geographies }) =>
        geographies.map((g) => (
          <Geography
            key={g.rsmKey}
            geography={g}
            vectorEffect="non-scaling-stroke"
          />
        ))
      }
    </Geographies>
  );
}

function Markers({ markers }: { markers: MapMarker[] }) {
  const { k } = useZoomPanContext();
  const s = 1 / k;

  return markers.map((m, i) => (
    <Marker key={i} coordinates={m.coords}>
      <circle
        r={6 * s}
        fill={m.color ?? "#d33"}
        stroke="white"
        strokeWidth={0.1 * s}
      />
      {m.text && (
        <text textAnchor="middle" dominantBaseline="central" fontSize={8 * s}>
          {m.text}
        </text>
      )}
    </Marker>
  ));
}
