// lib/game/useServerEvent.ts
import { useEffect, useRef } from "react";
import type { ServerToClientEvents } from "@on-track/shared";
import { socket } from "./socket";

export function useServerEvent<E extends keyof ServerToClientEvents>(
  event: E,
  handler: ServerToClientEvents[E],
) {
  // Always call the latest handler without re-subscribing on every render.
  const handlerRef = useRef(handler);
  useEffect(() => {
    handlerRef.current = handler;
  });

  useEffect(() => {
    const listener = ((...args: Parameters<ServerToClientEvents[E]>) =>
      (handlerRef.current as (...a: typeof args) => void)(
        ...args,
      )) as ServerToClientEvents[E];

    socket.on(event, listener as never);
    return () => {
      socket.off(event, listener as never);
    };
  }, [event]);
}
