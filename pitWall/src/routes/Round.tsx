import { useEffect, useMemo, useState } from "react";
import { useOutletContext, useParams } from "react-router";
import {
    get_results_of_fp1_of_round,
    get_results_of_fp2_of_round,
    get_results_of_fp3_of_round,
    get_results_of_qualy_of_round,
    get_results_of_qualySprint_of_round,
    get_results_of_race_of_round,
    get_results_of_raceSprint_of_round,
} from "../api/f1api";
import type { GetResultsProps, Race, RaceDetail } from "../api/types";
import { Link } from "react-router";

type OutletCtx = { year: number; races: Race[] };

type TabKey = "race" | "qualy" | "fp1" | "fp2" | "fp3" | "sprintQualy" | "sprintRace";

const TAB_LABELS: Record<TabKey, string> = {
    race: "Race",
    qualy: "Qualy",
    fp1: "FP1",
    fp2: "FP2",
    fp3: "FP3",
    sprintQualy: "Sprint Qualy",
    sprintRace: "Sprint Race",
};

const TAB_FETCHERS: Record<TabKey, (params: GetResultsProps) => Promise<RaceDetail>> = {
    race: get_results_of_race_of_round,
    qualy: get_results_of_qualy_of_round,
    fp1: get_results_of_fp1_of_round,
    fp2: get_results_of_fp2_of_round,
    fp3: get_results_of_fp3_of_round,
    sprintQualy: get_results_of_qualySprint_of_round,
    sprintRace: get_results_of_raceSprint_of_round,
};

function toDate(date: string, time?: string) {
    return new Date(`${date}T${time || "00:00:00Z"}`);
}

export default function Round() {
    const { year, races } = useOutletContext<OutletCtx>();
    const { round } = useParams();
    const roundNumber = Number(round);

    const race = useMemo(() => races.find((r) => r.round === roundNumber), [races, roundNumber]);

    const hasResults = useMemo(() => {
        if (!race) return false;
        return toDate(race.schedule.race.date, race.schedule.race.time) < new Date();
    }, [race]);

    const hasSprint = !!race?.schedule?.sprintRace?.date;

    const [activeTab, setActiveTab] = useState<TabKey>("race");
    const [cache, setCache] = useState<Partial<Record<TabKey, RaceDetail>>>({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setActiveTab("race");
        setCache({});
        setError(null);
    }, [roundNumber]);

    useEffect(() => {
        if (!hasResults || !race || cache[activeTab]) return;

        let cancelled = false;
        setLoading(true);
        setError(null);

        TAB_FETCHERS[activeTab]({ year, round: roundNumber })
            .then((data) => {
                if (!cancelled) setCache((prev) => ({ ...prev, [activeTab]: data }));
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
    }, [activeTab, hasResults, race, year, roundNumber, cache]);

    if (!race) {
        return <p className="round-status">Choisis une manche dans la frise ci-dessus.</p>;
    }

    const podium = cache.race?.raceResults?.slice(0, 3) ?? [];
    const tabs: TabKey[] = hasSprint
        ? ["race", "qualy", "sprintRace", "sprintQualy", "fp1"]
        : ["race", "qualy", "fp3", "fp2", "fp1"];

    return (
        <div className="round-detail">
            <div className="round-header">
                <div>
                    <h2>{race.raceName}</h2>
                    <p className="round-subtitle">
                        <Link to={"/tracks/" + race.circuit.circuitId}>
                            {race.circuit.circuitName} — {race.circuit.city}, {race.circuit.country}
                        </Link>
                    </p>
                </div>
                <span className="round-date">
                    {toDate(race.schedule.race.date, race.schedule.race.time).toLocaleDateString("fr-FR", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                    })}
                </span>
            </div>

            {!hasResults && (
                <div className="round-schedule">
                    {(["fp1", "fp2", "fp3", "sprintQualy", "sprintRace", "qualy", "race"] as const).map((session) => {
                        const s = race.schedule[session];
                        if (!s?.date) return null;
                        return (
                            <div key={session} className="round-schedule-card">
                                <p className="round-schedule-label">{TAB_LABELS[session as TabKey]}</p>
                                <p className="round-schedule-value">
                                    {toDate(s.date, s.time).toLocaleString("fr-FR", {
                                        day: "numeric",
                                        month: "short",
                                        hour: "2-digit",
                                        minute: "2-digit",
                                    })}
                                </p>
                            </div>
                        );
                    })}
                </div>
            )}

            {hasResults && (
                <>
                    {podium.length > 0 && (
                        <div className="round-podium">
                            {podium.map((r, i) => (
                                <div key={r.driver.driverId} className={`round-podium-card round-podium-card--${i + 1}`}>
                                    <p className="round-podium-pos">P{i + 1}</p>
                                    <p className="round-podium-driver">
                                        {r.driver.name} {r.driver.surname}
                                    </p>
                                    <p className="round-podium-team">{r.team.teamName}</p>
                                    <p className="round-podium-points">{r.points} pts</p>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="tabs-pill round-tabs">
                        {tabs.map((tab) => (
                            <button
                                key={tab}
                                className={activeTab === tab ? "active" : ""}
                                onClick={() => setActiveTab(tab)}
                            >
                                {TAB_LABELS[tab]}
                            </button>
                        ))}
                    </div>

                    {loading && <p className="round-status">Chargement...</p>}
                    {error && <p className="round-status round-status--error">{error}</p>}

                    {!loading && !error && cache[activeTab] && (
                        <div className="round-table-wrap">
                            <RoundResultsTable tab={activeTab} data={cache[activeTab]!} season={year} />
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

function RoundResultsTable({ tab, data, season }: { tab: TabKey; data: RaceDetail; season: number }) {
    if (tab === "race" && data.raceResults) {
        return (
            <table className="standings-table">
                <thead>
                    <tr>
                        <th className="pos">Pos</th>
                        <th>Driver</th>
                        <th className="team-col">Team</th>
                        <th className="text-right">Time / Retired</th>
                        <th className="text-right pts-col">Points</th>
                    </tr>
                </thead>
                <tbody>
                    {data.raceResults.map((r) => (
                        <tr key={r.driver.driverId}>
                            <td className="pos">{r.position}</td>
                            <td>
                                <Link to={"/drivers/" + r.driver.driverId + "/" + season} className="driver-cell">
                                    <span className="driver-name">{r.driver.name} {r.driver.surname}</span>
                                </Link>
                            </td>
                            <td>
                                <Link to={"/teams/" + r.team.teamId} >
                                    <span className="team-badge">{r.team.teamName}</span>
                                </Link>
                            </td>
                            <td className="text-right text-muted">{r.retired ?? r.time ?? "-"}</td>
                            <td className="text-right text-bold">{r.points}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        );
    }

    if (tab === "qualy" && data.qualyResults) {
        return (
            <table className="standings-table">
                <thead>
                    <tr>
                        <th className="pos">Grid</th>
                        <th>Driver</th>
                        <th className="team-col">Team</th>
                        <th className="text-right">Q1</th>
                        <th className="text-right">Q2</th>
                        <th className="text-right">Q3</th>
                    </tr>
                </thead>
                <tbody>
                    {data.qualyResults.map((r) => (
                        <tr key={r.driverId}>
                            <td className="pos">{r.gridPosition}</td>
                            <td className="driver-cell">
                                <span className="driver-name">
                                    {r.driver.name} {r.driver.surname}
                                </span>
                            </td>
                            <td>
                                <span className="team-badge">{r.team.teamName}</span>
                            </td>
                            <td className="text-right text-muted">{r.q1 || "-"}</td>
                            <td className="text-right text-muted">{r.q2 || "-"}</td>
                            <td className="text-right text-muted">{r.q3 || "-"}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        );
    }

    if (tab === "fp1" || tab === "fp2" || tab === "fp3") {
        const results = tab === "fp1" ? data.fp1Results : tab === "fp2" ? data.fp2Results : data.fp3Results;
        if (!results) return null;
        return (
            <table className="standings-table">
                <thead>
                    <tr>
                        <th className="pos">#</th>
                        <th>Driver</th>
                        <th className="team-col">Team</th>
                        <th className="text-right">Time</th>
                    </tr>
                </thead>
                <tbody>
                    {results.map((r, i) => (
                        <tr key={r.driverId}>
                            <td className="pos">{i + 1}</td>
                            <td className="driver-cell">
                                <span className="driver-name">
                                    {r.driver.name} {r.driver.surname}
                                </span>
                            </td>
                            <td>
                                <span className="team-badge">{r.team.teamName}</span>
                            </td>
                            <td className="text-right text-muted">{r.time || "-"}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        );
    }

    if (tab === "sprintQualy" && data.sprintQualyResults) {
        return (
            <table className="standings-table">
                <thead>
                    <tr>
                        <th className="pos">Grid</th>
                        <th>Driver</th>
                        <th className="team-col">Team</th>
                        <th className="text-right">SQ1</th>
                        <th className="text-right">SQ2</th>
                        <th className="text-right">SQ3</th>
                    </tr>
                </thead>
                <tbody>
                    {data.sprintQualyResults.map((r) => (
                        <tr key={r.driverId}>
                            <td className="pos">{r.gridPosition}</td>
                            <td className="driver-cell">
                                <span className="driver-name">
                                    {r.driver.name} {r.driver.surname}
                                </span>
                            </td>
                            <td>
                                <span className="team-badge">{r.team.teamName}</span>
                            </td>
                            <td className="text-right text-muted">{r.sq1 || "-"}</td>
                            <td className="text-right text-muted">{r.sq2 || "-"}</td>
                            <td className="text-right text-muted">{r.sq3 || "-"}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        );
    }

    if (tab === "sprintRace" && data.sprintRaceResults) {
        return (
            <table className="standings-table">
                <thead>
                    <tr>
                        <th className="pos">Pos</th>
                        <th>Driver</th>
                        <th className="team-col">Team</th>
                        <th className="text-right">Grid</th>
                        <th className="text-right pts-col">Points</th>
                    </tr>
                </thead>
                <tbody>
                    {data.sprintRaceResults.map((r) => (
                        <tr key={r.driverId}>
                            <td className="pos">{r.position}</td>
                            <td className="driver-cell">
                                <span className="driver-name">
                                    {r.driver.name} {r.driver.surname}
                                </span>
                            </td>
                            <td>
                                <span className="team-badge">{r.team.teamName}</span>
                            </td>
                            <td className="text-right text-muted">{r.gridPosition}</td>
                            <td className="text-right text-bold">{r.points}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        );
    }

    return null;
}