import { useEffect, useMemo, useState } from "react";
import { Link, Outlet, useParams } from "react-router";
import { get_races } from "../api/f1api";
import type { Race } from "../api/types";

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: CURRENT_YEAR - 1949 }, (_, i) => CURRENT_YEAR - i);

function toDate(date: string, time?: string) {
    return new Date(`${date}T${time || "00:00:00Z"}`);
}

export default function Races() {
    const [year, setYear] = useState<number>(CURRENT_YEAR);
    const [races, setRaces] = useState<Race[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { round } = useParams();

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setError(null);

        get_races(year)
            .then((data) => {
                if (!cancelled) setRaces(data);
            })
            .catch((e) => {
                if (!cancelled) setError(e.message);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [year]);

    const now = useMemo(() => new Date(), []);

    const nextRound = useMemo(() => {
        const upcoming = races
            .filter((r) => toDate(r.schedule.race.date, r.schedule.race.time) >= now)
            .sort((a, b) => a.round - b.round);
        return upcoming[0]?.round ?? null;
    }, [races, now]);

    const completedCount = useMemo(
        () => races.filter((r) => toDate(r.schedule.race.date, r.schedule.race.time) < now).length,
        [races, now]
    );

    return (
        <div className="races-page">
            <div className="races-header">
                <select
                    className="season-select"
                    value={year}
                    onChange={(e) => setYear(Number(e.target.value))}
                >
                    {YEARS.map((y) => (
                        <option key={y} value={y}>
                            {y}
                        </option>
                    ))}
                </select>

                {!loading && !error && races.length > 0 && (
                    <span className="races-progress">
                        Round {Math.min(completedCount + 1, races.length)}/{races.length}
                    </span>
                )}
            </div>

            {loading && <p className="races-status">Chargement...</p>}
            {error && <p className="races-status races-status--error">{error}</p>}

            {!loading && !error && (
                <div className="races-timeline">
                    {races.map((race) => {
                        const raceDate = toDate(race.schedule.race.date, race.schedule.race.time);
                        const isDone = raceDate < now;
                        const isNext = race.round === nextRound;
                        const isActive = round === String(race.round);

                        return (
                            <Link
                                key={race.raceId}
                                to={`/races/${race.round}`}
                                className={[
                                    "race-card",
                                    isDone ? "race-card--done" : "",
                                    isNext ? "race-card--next" : "",
                                    isActive ? "race-card--active" : "",
                                ]
                                    .filter(Boolean)
                                    .join(" ")}
                            >
                                <div className="race-card-top">
                                    <span className="race-card-round">Round {race.round}</span>
                                    {isNext && <span className="race-card-badge">À venir</span>}
                                </div>
                                <p className="race-card-circuit">{race.circuit.circuitName}</p>
                                <p className="race-card-location">
                                    {race.circuit.city}, {race.circuit.country}
                                </p>
                                <p className="race-card-date">
                                    {raceDate.toLocaleDateString("fr-FR", {
                                        day: "numeric",
                                        month: "short",
                                    })}
                                </p>
                            </Link>
                        );
                    })}
                </div>
            )}

            {!loading && (
                <div className="races-detail">
                    <Outlet context={{ year, races }} />
                </div>
            )}
        </div>
    );
}