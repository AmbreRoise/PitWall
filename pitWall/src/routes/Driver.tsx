import { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import { get_one_driver_and_results, get_one_driver } from "../api/f1api";
import { type DriverSeason, type Driver } from "../api/types";

const currentYear = new Date().getFullYear();
const years = Array.from({ length: currentYear - 1950 + 1 }, (_, i) => currentYear - i);

export default function Driver() {
    const { driver_id, year: yearParam } = useParams();

    const [driverInfo, setDriverInfo] = useState<Driver | null>(null);
    const [seasonData, setSeasonData] = useState<DriverSeason | null>(null);
    const [year, setYear] = useState<number>(() => {
        const parsedYear = Number(yearParam);
        return Number.isInteger(parsedYear) ? parsedYear : currentYear;
    });
    const [loadingCareer, setLoadingCareer] = useState(true);
    const [loadingSeason, setLoadingSeason] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Stats de carrière
    useEffect(() => {
        if (!driver_id) return;
        setLoadingCareer(true);

        get_one_driver(driver_id)
            .then(setDriverInfo)
            .catch(() => { })
            .finally(() => setLoadingCareer(false));
    }, [driver_id]);

    // Résultats de la saison sélectionnée
    useEffect(() => {
        if (!driver_id) return;
        setLoadingSeason(true);
        setError(null);

        get_one_driver_and_results(driver_id, year)
            .then(setSeasonData)
            .catch(() => setError("Impossible de charger les résultats pour la saison " + year))
            .finally(() => setLoadingSeason(false));
    }, [driver_id, year]);

    if (loadingCareer && loadingSeason) return <p className="standings-loading">Chargement...</p>;

    const driver = driverInfo ?? seasonData?.driver;
    const team = seasonData?.team;
    const results = seasonData?.results ?? [];

    const seasonPoints = results.reduce(
        (sum, r) => sum + (r.result?.pointsObtained ?? 0) + (r.sprintResult?.pointsObtained ?? 0),
        0
    );
    const seasonWins = results.filter((r) => r.result?.finishingPosition === 1).length;
    const seasonPodiums = results.filter(
        (r) =>
            !r.result?.retired &&
            r.result?.finishingPosition !== undefined &&
            r.result.finishingPosition <= 3
    ).length;

    if (!driver) return null;

    return (
        <>
            <div className="driver-detail-header">
                <div>
                    <h2>
                        {driver.name} {driver.surname}
                    </h2>
                    <p className="driver-detail-subtitle">
                        #{driver.number} · {driver.nationality}
                        {team && (
                            <>
                                {" · "}
                                <Link to={`/teams/${team.teamId}`}>{team.teamName}</Link>
                            </>
                        )}
                    </p>
                </div>
                <a href={driver.url} target="_blank" rel="noreferrer">
                    Wikipedia
                </a>
            </div>

            <p className="driver-section-label">Carrière</p>
            <div className="driver-detail-stats" style={{ marginBottom: "1.75rem" }}>
                <div className="driver-stat-card">
                    <p className="driver-stat-label">Points totaux</p>
                    <p className="driver-stat-value">
                        {loadingCareer ? "…" : (driverInfo?.points ?? "N/A")}
                    </p>
                </div>
                <div className="driver-stat-card">
                    <p className="driver-stat-label">Victoires</p>
                    <p className="driver-stat-value">
                        {loadingCareer ? "…" : (driverInfo?.wins ?? "N/A")}
                    </p>
                </div>
            </div>

            <div className="driver-season-header">
                <p className="driver-section-label">Saison</p>
                <select
                    className="season-select"
                    value={year}
                    onChange={(e) => setYear(Number(e.target.value))}
                >
                    {years.map((y) => (
                        <option key={y} value={y}>
                            {y}
                        </option>
                    ))}
                </select>
            </div>

            <div className="driver-detail-stats" style={{ marginBottom: "1.5rem" }}>
                <div className="driver-stat-card">
                    <p className="driver-stat-label">Points</p>
                    <p className="driver-stat-value">{loadingSeason ? "…" : seasonPoints}</p>
                </div>
                <div className="driver-stat-card">
                    <p className="driver-stat-label">Victoires</p>
                    <p className="driver-stat-value">{loadingSeason ? "…" : seasonWins}</p>
                </div>
                <div className="driver-stat-card">
                    <p className="driver-stat-label">Podiums</p>
                    <p className="driver-stat-value">{loadingSeason ? "…" : seasonPodiums}</p>
                </div>
            </div>

            {error && <p className="standings-error">{error}</p>}

            {!loadingSeason && !error && results.length === 0 && (
                <p className="standings-loading">Aucun résultat pour cette saison.</p>
            )}

            {!loadingSeason && !error && results.length > 0 && (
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
                                    <td className="text-right">{r.result?.gridPosition ?? "N/A"}</td>
                                    <td className="text-right">
                                        {r.result?.retired ? (
                                            <span title={r.result.retired} className="dnf-badge">
                                                DNF
                                            </span>
                                        ) : (
                                            r.result?.finishingPosition ?? "N/A"
                                        )}
                                    </td>
                                    <td className="text-right text-bold">
                                        {r.result?.pointsObtained ?? 0}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </>
    );
}