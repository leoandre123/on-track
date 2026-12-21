import { createContext, useContext } from 'react'
import type { GameStateDto, Player } from '@on-track/shared'
import type { GameSocket } from './socket'

export type GameContextValue = {
    connected: boolean,
    joined: boolean,
    state: GameStateDto | null,
    playerId: string | null,
    currentPlayer: Player | null,
    socket: GameSocket
}

export const GameContext = createContext<GameContextValue | null>(null)

export function useGame(): GameContextValue {
    const value = useContext(GameContext)
    if (!value) throw new Error('useGame must be used inside <GameProvider>')
    return value
}