import { useEffect, useRef, useState } from "react";
import {
    get_latest_session,
    get_next_session,
    is_session_live,
    get_session_drivers,
    get_positions,
    get_intervals,
    get_laps,
    get_stints,
    get_race_control,
    get_weather
} from "../api/openF1Api";
import type {
    OpenF1Session,
    OpenF1Driver,
    OpenF1Position,
    OpenF1Interval,
    OpenF1Lap,
    OpenF1Stint,
    OpenF1RaceControl,
    OpenF1Weather,
    LiveDriverRow
} from "../api/types";

const POLL_INTERVAL_MS = 4000; // classement / écarts / tours — rythme OpenF1
const SLOW_POLL_INTERVAL_MS = 15000; // pneus / direction de course / météo

type PageStatus = "loading" | "live" | "no-live" | "error";

function formatGap(value: number | "+1 LAP" | null) {
    if (value === null || value === undefined) return "—";
    if (value === "+1 LAP") return "+1 tour";
    return `+${value.toFixed(3)}`;
}

function formatLap(seconds: number | null) {
    if (seconds === null || seconds === undefined) return "—";
    const minutes = Math.floor(seconds / 60);
    const rest = (seconds % 60).toFixed(3).padStart(6, "0");
    return `${minutes}:${rest}`;
}

function formatSessionDate(iso: string) {
    return new Date(iso).toLocaleString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

export default function Live() {
    const [status, setStatus] = useState<PageStatus>("loading");
    const [session, setSession] = useState<OpenF1Session | null>(null);
    const [nextSession, setNextSession] = useState<OpenF1Session | null>(null);
    const [rows, setRows] = useState<LiveDriverRow[]>([]);
    const [raceControl, setRaceControl] = useState<OpenF1RaceControl[]>([]);
    const [weather, setWeather] = useState<OpenF1Weather | null>(null);
    const [error, setError] = useState<string | null>(null);

    // Dernière valeur connue par pilote
    const driversRef = useRef<Map<number, OpenF1Driver>>(new Map());
    const positionsRef = useRef<Map<number, OpenF1Position>>(new Map());
    const intervalsRef = useRef<Map<number, OpenF1Interval>>(new Map());
    const lapsRef = useRef<Map<number, OpenF1Lap>>(new Map());
    const stintsRef = useRef<Map<number, OpenF1Stint>>(new Map());
    const lastPollRef = useRef<{ pos?: string; itv?: string; lap?: string; rc?: string; wx?: string }>({});

    function rebuildRows() {
        const next: LiveDriverRow[] = Array.from(driversRef.current.keys()).map(num => {
            const driver = driversRef.current.get(num)!;
            const position = positionsRef.current.get(num);
            const interval = intervalsRef.current.get(num);
            const lap = lapsRef.current.get(num);
            const stint = stintsRef.current.get(num);
            return {
                driver,
                position: position?.position ?? null,
                gapToLeader: interval?.gap_to_leader ?? null,
                interval: interval?.interval ?? null,
                lastLapDuration: lap?.lap_duration ?? null,
                compound: stint?.compound ?? null,
                stintCount: stint?.stint_number ?? 0
            };
        });
        next.sort((a, b) => (a.position ?? 99) - (b.position ?? 99));
        setRows(next);
    }

    async function pollFast(sessionKey: number) {
        try {
            const [newPositions, newIntervals, newLaps] = await Promise.all([
                get_positions(sessionKey, lastPollRef.current.pos),
                get_intervals(sessionKey, lastPollRef.current.itv),
                get_laps(sessionKey, lastPollRef.current.lap)
            ]);

            for (const p of newPositions) positionsRef.current.set(p.driver_number, p);
            for (const i of newIntervals) intervalsRef.current.set(i.driver_number, i);
            for (const l of newLaps) {
                const current = lapsRef.current.get(l.driver_number);
                if (!current || l.lap_number >= current.lap_number) lapsRef.current.set(l.driver_number, l);
            }

            if (newPositions.length) lastPollRef.current.pos = newPositions[newPositions.length - 1].date;
            if (newIntervals.length) lastPollRef.current.itv = newIntervals[newIntervals.length - 1].date;
            if (newLaps.length) lastPollRef.current.lap = newLaps[newLaps.length - 1].date_start;

            rebuildRows();
        } catch { }
    }

    async function pollSlow(sessionKey: number) {
        try {
            const [stints, newRaceControl, newWeather] = await Promise.all([
                get_stints(sessionKey),
                get_race_control(sessionKey, lastPollRef.current.rc),
                get_weather(sessionKey, lastPollRef.current.wx)
            ]);

            for (const num of driversRef.current.keys()) {
                const driverStints = stints
                    .filter(s => s.driver_number === num)
                    .sort((a, b) => b.stint_number - a.stint_number);
                if (driverStints[0]) stintsRef.current.set(num, driverStints[0]);
            }

            if (newRaceControl.length) {
                setRaceControl(prev => [...newRaceControl].reverse().concat(prev).slice(0, 20));
                lastPollRef.current.rc = newRaceControl[newRaceControl.length - 1].date;
            }

            if (newWeather.length) {
                setWeather(newWeather[newWeather.length - 1]);
                lastPollRef.current.wx = newWeather[newWeather.length - 1].date;
            }

            rebuildRows();
        } catch { }
    }

    useEffect(() => {
        let fastTimer: number;
        let slowTimer: number;
        let cancelled = false;

        async function init() {
            try {
                const latest = await get_latest_session();

                if (!latest || !is_session_live(latest)) {
                    if (cancelled) return;
                    setSession(latest);
                    const next = await get_next_session();
                    if (cancelled) return;
                    setNextSession(next);
                    setStatus("no-live");
                    return;
                }

                const drivers = await get_session_drivers(latest.session_key);
                if (cancelled) return;
                for (const d of drivers) driversRef.current.set(d.driver_number, d);

                setSession(latest);
                setStatus("live");
                rebuildRows();

                await pollFast(latest.session_key);
                await pollSlow(latest.session_key);

                fastTimer = window.setInterval(() => {
                    if (!is_session_live(latest)) {
                        window.clearInterval(fastTimer);
                        window.clearInterval(slowTimer);
                        setStatus("no-live");
                        return;
                    }
                    pollFast(latest.session_key);
                }, POLL_INTERVAL_MS);

                slowTimer = window.setInterval(() => pollSlow(latest.session_key), SLOW_POLL_INTERVAL_MS);
            } catch {
                if (!cancelled) {
                    setError("Impossible de charger les données live.");
                    setStatus("error");
                }
            }
        }

        init();

        return () => {
            cancelled = true;
            window.clearInterval(fastTimer);
            window.clearInterval(slowTimer);
        };
    }, []);

    if (status === "loading") {
        return <p className="standings-loading">Chargement…</p>;
    }

    if (status === "error") {
        return <p className="standings-error">{error}</p>;
    }

    if (status === "no-live") {
        return (
            <div className="standings-card">
                <div className="standings-card-header">
                    <span>Aucune session en direct</span>
                </div>
                <div style={{ padding: "1.5rem" }}>
                    {nextSession ? (
                        <p>
                            Prochaine session : <strong>{nextSession.session_name}</strong> — {nextSession.circuit_short_name}, {formatSessionDate(nextSession.date_start)}
                        </p>
                    ) : (
                        <p className="text-muted">Pas de session à venir pour le moment.</p>
                    )}
                </div>
            </div>
        );
    }

    const latestFlag = raceControl.find(rc => rc.flag);

    return (
        <div className="races-page">
            <div className="standings-header">
                <h2>
                    {session?.circuit_short_name} — {session?.session_name}{" "}
                    <span className="badge red">LIVE</span>
                </h2>
                {weather && (
                    <span className="text-muted">
                        Air {Math.round(weather.air_temperature)}°C · Piste {Math.round(weather.track_temperature)}°C
                    </span>
                )}
            </div>

            {latestFlag && (
                <div className="badge red" style={{ width: "fit-content" }}>
                    {latestFlag.flag} — {latestFlag.message}
                </div>
            )}

            <div className="standings-card">
                <div className="standings-card-header">
                    <span>Classement en direct</span>
                </div>
                <div className="standings-table-wrap">
                    <table className="standings-table">
                        <thead>
                            <tr>
                                <th>Pos</th>
                                <th>Pilote</th>
                                <th className="text-right">Écart</th>
                                <th className="text-right">Intervalle</th>
                                <th className="text-right">Dernier tour</th>
                                <th className="text-right">Pneu</th>
                                <th className="text-right">Arrêts</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map(row => (
                                <tr key={row.driver.driver_number}>
                                    <td className="pos">{row.position ?? "—"}</td>
                                    <td>
                                        <div className="driver-cell">
                                            <span className="driver-name">{row.driver.name_acronym}</span>
                                            <span className="driver-short">{row.driver.team_name}</span>
                                        </div>
                                    </td>
                                    <td className="text-right text-muted">{formatGap(row.gapToLeader)}</td>
                                    <td className="text-right text-muted">{formatGap(row.interval)}</td>
                                    <td className="text-right">{formatLap(row.lastLapDuration)}</td>
                                    <td className="text-right">{row.compound ?? "—"}</td>
                                    <td className="text-right text-muted">{row.stintCount}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {raceControl.length > 0 && (
                <div className="standings-card">
                    <div className="standings-card-header">
                        <span>Direction de course</span>
                    </div>
                    <ul style={{ padding: "0.5rem 1.25rem" }}>
                        {raceControl.map((rc, i) => (
                            <li key={i}>
                                <span className="text-muted">{new Date(rc.date).toLocaleTimeString("fr-FR")}</span> — {rc.message}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}