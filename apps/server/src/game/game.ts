import type { ActiveStep, ClientToServerEvents, GamePhase, GameStateDto, GameStep, Player, ServerToClientEvents } from "@on-track/shared";
import { randomUUID } from "crypto";
import type { Server } from "socket.io";




export class Game {

    constructor(server: Server<ClientToServerEvents, ServerToClientEvents>) {
        this.server = server;
        this.load();
    }

    phase: GamePhase = "lobby";
    plan: GameStep[] = [];
    activeStep?: ActiveStep;
    currentStep = 0;
    stepStartedAt = 0;
    players: Player[] = [];
    server: Server<ClientToServerEvents, ServerToClientEvents>;


    load() {
        this.plan = [
            { kind: "jingle", type: "intro" },
            { kind: "trip", videoUrl: "", destination: "Uppsala" },
            { kind: "question", questions: ["Fråga 1?", "fråga 2?"] },
            { kind: "question", questions: ["Fråga 1?", "fråga 2?"] },
            { kind: "music", }
        ]

        this.broadcastState();
    }

    start() {
        if (this.phase != "lobby") {
            throw new Error("The game has already started");
        }
        this.phase = "game";
        this.startStep(0);
    }

    advance() {
        if (this.currentStep >= this.plan.length - 1) {
            this.phase = "gameover";
            this.broadcastState();
        } else {
            this.startStep(this.currentStep + 1);
        }
    }

    startStep(index: number) {
        this.currentStep = index;
        this.stepStartedAt = Date.now();


        this.broadcastState();
    }

    reset(removePlayers: boolean) {
        this.phase = "lobby";
        this.currentStep = -1;

        if (removePlayers) {
            this.players = [];
        } else {
            this.players.forEach(x => x.score = 0);
        }
        this.broadcastState();
    }

    addPlayer(name: string, playerId?: string): string {
        let player: Player | undefined;

        if (!playerId || !(player = this.players.find(p => p.id === playerId))) {
            player = {
                id: randomUUID(),
                name: name,
                score: 0,
            };
            this.players.push(player);
        }

        this.broadcastState();
        return player.id;
    }

    removePlayer(playerId: string) {
        this.players = this.players.filter(x => x.id != playerId);
        this.broadcastState();
    }


    getState(): GameStateDto {
        return {
            currentStep: this.currentStep,
            phase: this.phase,
            plan: this.plan,
            players: this.players,
            stepStartedAt: this.stepStartedAt,
        };
    }

    broadcastState() {
        this.server.emit("game:state", this.getState());
    }
}