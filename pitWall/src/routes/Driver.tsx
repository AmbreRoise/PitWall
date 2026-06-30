import { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import { get_one_driver_and_results } from "../api/f1api";
import type { DriverSeason } from "../api/types";

export default function Driver() {
    const { driver_id } = useParams();
    const [data, setData] = useState<DriverSeason | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!driver_id) return;
        setLoading(true);
        setError(null);

        get_one_driver_and_results(driver_id)
            .then(setData)
            .catch(() => setError("Impossible de charger ce pilote"))
            .finally(() => setLoading(false));
    }, [driver_id]);

    if (loading) return <p className="standings-loading">Chargement...</p>;
    if (error) return <p className="standings-error">{error}</p>;
    if (!data) return null;

    const { driver, team, results } = data;
    const totalPoints = results.reduce(
        (sum, r) => sum + (r.result?.pointsObtained ?? 0) + (r.sprintResult?.pointsObtained ?? 0),
        0
    );
    const wins = results.filter((r) => r.result?.finishingPosition === 1).length;
    const podiums = results.filter(
        (r) => r.result?.finishingPosition !== undefined && r.result.finishingPosition <= 3
    ).length;

    return (
        <>
            <div className="driver-detail-header">
                <div>
                    <h2>
                        {driver.name} {driver.surname}
                    </h2>
                    <p className="driver-detail-subtitle">
                        #{driver.number} · {driver.nationality} ·{" "}
                        {team && <Link to={`/teams/${team.teamId}`}>{team.teamName}</Link>}
                    </p>
                </div>
                <a href={driver.url} target="_blank" rel="noreferrer">
                    Wikipedia
                </a>
            </div>

            <div className="driver-detail-stats">
                <div className="driver-stat-card">
                    <p className="driver-stat-label">Points</p>
                    <p className="driver-stat-value">{totalPoints}</p>
                </div>
                <div className="driver-stat-card">
                    <p className="driver-stat-label">Victoires</p>
                    <p className="driver-stat-value">{wins}</p>
                </div>
                <div className="driver-stat-card">
                    <p className="driver-stat-label">Podiums</p>
                    <p className="driver-stat-value">{podiums}</p>
                </div>
            </div>

            <p className="driver-results-title">Résultats de la saison</p>
            <div className="standings-table-wrap">
                <table className="standings-table driver-results-table">
                    <thead>
                        <tr>
                            <th className="round-col">Round</th>
                            <th>Course</th>
                            <th className="text-right">Grille</th>
                            <th className="text-right">Arrivée</th>
                            <th className="text-right">Points</th>
                        </tr>
                    </thead>
                    <tbody>
                        {results.map((r) => (
                            <tr key={r.race.raceId}>
                                <td className="round-col">{r.race.round}</td>
                                <td>{r.race.name}</td>
                                <td className="text-right">{r.result?.gridPosition ?? "-"}</td>
                                <td className="text-right">
                                    {r.result?.retired ? (
                                        <span title={r.result.retired}>DNF</span>
                                    ) : (
                                        r.result?.finishingPosition ?? "-"
                                    )}
                                </td>
                                <td className="text-right text-bold">{r.result?.pointsObtained ?? 0}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
}