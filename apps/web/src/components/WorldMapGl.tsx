import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  Layer,
  Map,
  Marker,
  Source,
  type MapRef,
  type StyleSpecification,
} from "react-map-gl/maplibre";
import { setWorkerUrl } from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import "maplibre-gl/dist/maplibre-gl.css";
import type { LonLat } from "@on-track/shared";
import countriesUrl from "../assets/maps/world-countries.geojson?url";
import lakesUrl from "../assets/maps/world-lakes.geojson?url";
import riversUrl from "../assets/maps/world-rivers.geojson?url";
import styles from "./WorldMapGl.module.css";

setWorkerUrl(workerUrl);

const WATER = "#55919b";
const GROUND = "#f9ed9f";
const BORDER = "#b8ad95";

type MapMarker = {
  coords: LonLat;
  text?: string;
  color?: string;
  size?: number;
};

export type MapKeyframe = {
  t: number;
  center: LonLat;
  zoom: number;
};

type Props = {
  center?: LonLat;
  zoom?: number;
  markers?: MapMarker[];
  route?: [LonLat, LonLat];
  interactable?: boolean;
  keyframes?: MapKeyframe[];
  onPress?: (coords: LonLat) => void;
};

const MAP_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    countries: { type: "geojson", data: countriesUrl },
    lakes: { type: "geojson", data: lakesUrl },
    rivers: { type: "geojson", data: riversUrl },
  },
  layers: [
    {
      id: "water",
      type: "background",
      paint: { "background-color": WATER },
    },
    {
      id: "countries",
      type: "fill",
      source: "countries",
      paint: { "fill-color": GROUND },
    },
    {
      id: "borders",
      type: "line",
      source: "countries",
      layout: { "line-join": "round" },
      paint: { "line-color": BORDER, "line-width": 1 },
    },
    {
      id: "rivers",
      type: "line",
      source: "rivers",
      // Natural Earth ranks rivers 1 (largest) to 12 (smallest).
      // Show more of them for each zoom level.
      filter: [
        "<=",
        ["get", "rank"],
        ["step", ["zoom"], 0, 3, 3, 4, 5, 5, 7, 6, 9, 7, 12],
      ],
      layout: { "line-join": "round", "line-cap": "round" },
      paint: {
        "line-color": WATER,
        "line-width": ["case", ["<=", ["get", "rank"], 3], 1.4, 1],
      },
    },
    {
      id: "lakes",
      type: "fill",
      source: "lakes",
      paint: { "fill-color": WATER },
    },
  ],
};

export function WorldMap({
  center = [0, 20],
  zoom = 1,
  markers = [],
  interactable = false,
  route,
  keyframes,
  onPress,
}: Props) {
  const mapRef = useRef<MapRef>(null);
  const [loaded, setLoaded] = useState(false);
  const [lon, lat] = center;

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loaded) return;

    if (!keyframes?.length) {
      map.jumpTo({ center: [lon, lat], zoom: toMapZoom(map, zoom) });
      return;
    }

    const [first, ...rest] = keyframes;
    map.jumpTo(toCamera(map, first));

    // Each keyframe is a flight that starts when the previous one is reached.
    let previous = first;
    const timers = rest.map((next) => {
      const { t } = previous;
      previous = next;
      return setTimeout(
        () =>
          map.flyTo({
            ...toCamera(map, next),
            duration: (next.t - t) * 1000,
            easing: easeInOut,
            essential: true, // also fly when the OS asks for reduced motion
          }),
        (t - first.t) * 1000,
      );
    });

    return () => {
      timers.forEach(clearTimeout);
      map.stop();
    };
  }, [loaded, keyframes, lon, lat, zoom]);

  return (
    <div className={styles.map} style={{ background: WATER }}>
      <Map
        ref={mapRef}
        mapStyle={MAP_STYLE}
        initialViewState={{ longitude: lon, latitude: lat, zoom }}
        maxZoom={9}
        interactive={interactable}
        dragRotate={false}
        pitchWithRotate={false}
        touchPitch={false}
        attributionControl={false}
        reuseMaps
        onLoad={() => setLoaded(true)}
        onClick={(e) => {
          console.log("PRESS");
          const { lng, lat } = e.lngLat.wrap();
          onPress?.([lng, lat]);
        }}>
        {route && (
          <Source
            type="geojson"
            data={{
              type: "Feature",
              properties: {},
              geometry: { type: "LineString", coordinates: route },
            }}>
            <Layer
              type="line"
              paint={{ "line-color": "#d33", "line-width": 3 }}
            />
          </Source>
        )}
        {markers.map((m, i) => (
          <Marker key={i} longitude={m.coords[0]} latitude={m.coords[1]}>
            <div
              className={styles.marker}
              style={
                {
                  "--color": m.color ?? "#d33",
                  "--size": m.size ?? 1,
                } as CSSProperties
              }>
              {m.text && <span className={styles.label}>{m.text}</span>}
            </div>
          </Marker>
        ))}
      </Map>
    </div>
  );
}

function toCamera(map: MapRef, { center, zoom }: MapKeyframe) {
  return { center, zoom: toMapZoom(map, zoom) };
}

// Our zoom is a scale: 1 shows 300° of longitude across the map, 2 shows half
// of that. MapLibre's zoom is a power of two: at 0 the world is 512px wide.
function toMapZoom(map: MapRef, zoom: number) {
  const width = map.getContainer().clientWidth || 800; // 0 while hidden
  const worldWidth = width * (360 / 300) * zoom;
  return Math.log2(worldWidth / 512);
}

function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
}
