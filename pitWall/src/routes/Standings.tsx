import { useEffect, useState } from "react";
import { type DriversChampionship, type ConstructorsChampionships } from "../api/types";
import { get_constructors_championship, get_drivers_championship } from "../api/f1api";
import { Link } from "react-router";

const currentYear = new Date().getFullYear();
const years = Array.from({ length: currentYear - 1950 + 1 }, (_, i) => currentYear - i);

export default function Standings() {
    const [tab, setTab] = useState<"drivers" | "constructors">("drivers");
    const [season, setSeason] = useState<string>(currentYear.toString());

    return (
        <div id="info">
            <div className="standings-header">
                <h1>Standings</h1>
                <select className="season-select" value={season} onChange={(e) => setSeason(e.target.value)}>
                    {years.map(element => (
                        <option key={element} value={element.toString()}>
                            {element.toString()} Season
                        </option>
                    ))}
                </select>
            </div>

            <div className="tabs-pill">
                <button
                    className={tab === "drivers" ? "active" : ""}
                    onClick={() => setTab("drivers")}
                >
                    Drivers
                </button>
                <button
                    className={tab === "constructors" ? "active" : ""}
                    onClick={() => setTab("constructors")}
                >
                    Constructors
                </button>
            </div>

            {tab === "drivers" ? <DriversChampionship season={season} /> : <ConstructorsChampionship season={season} />}
        </div>
    );
}

function DriversChampionship({ season }: { season: string }) {
    const [infos, setInfos] = useState<DriversChampionship[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>("");

    async function loadInfos() {
        setLoading(true);

        try {
            const data = await get_drivers_championship(Number(season));
            setInfos(data);
        }
        catch (Error) {
            setError("Error while loading drivers championship.");
        }

        setLoading(false);
    }

    useEffect(() => {
        loadInfos();
    }, [season]);

    const maxPts = infos[0]?.points ?? 1;

    return (
        <div className="standings-card">
            <div className="standings-card-header">
                <span>Drivers championship</span>
                {/* TODO: afficher le round courant ici, ex: <span className="round-info">After round {currentRound}</span> — à brancher sur la donnée réelle de round/season une fois disponible dans l'API */}
            </div>

            {error && <p className="standings-error">{error}</p>}

            {loading ? (
                <p className="standings-loading">Chargement...</p>
            ) : (
                <div className="standings-table-wrap">
                    <table className="standings-table">
                        <thead>
                            <tr>
                                <th className="pos">#</th>
                                <th>Driver</th>
                                <th className="team-col">Team</th>
                                <th className="text-right wins-col">Wins</th>
                                <th className="text-right pts-col">Pts</th>
                                <th className="bar-col"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {infos.map(d => (
                                <tr key={d.classificationId}>
                                    <td className={`pos pos-${d.position}`}>{d.position}</td>
                                    <td>
                                        <Link to={"/drivers/" + d.driverId + "/" + season} className="driver-cell">
                                            <span className="driver-name">{d.driver.name} {d.driver.surname}</span>
                                            <span className="driver-short">{d.driver.shortName} · {d.driver.number}</span>
                                        </Link>
                                    </td>
                                    <td>
                                        <Link to={"/teams/" + d.teamId}>
                                            <span className="team-badge">{d.team.teamName}</span>
                                        </Link>
                                    </td>
                                    <td className="text-right text-muted">{d.wins}</td>
                                    <td className="text-right text-bold">{d.points}</td>
                                    <td className="bar-col">
                                        <div className="bar-wrap">
                                            <div className="bar" style={{ width: `${(d.points / maxPts) * 100}%` }} />
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

function ConstructorsChampionship({ season }: { season: string }) {
    const [infos, setInfos] = useState<ConstructorsChampionships[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>("");

    async function loadInfos() {
        setLoading(true);

        try {
            const data = await get_constructors_championship(Number(season));
            setInfos(data);
        }
        catch (Error) {
            setError("Error while loading drivers championship.");
        }

        setLoading(false);
    }

    useEffect(() => {
        loadInfos();
    }, [season]);

    const maxPts = infos[0]?.points ?? 1;

    return (
        <div className="standings-card">
            <div className="standings-card-header">
                <span>Constructors championship</span>
                {/* TODO: même chose ici pour le round courant */}
            </div>

            {error && <p className="standings-error">{error}</p>}

            {loading ? (
                <p className="standings-loading">Chargement...</p>
            ) : (
                <div className="standings-table-wrap">
                    <table className="standings-table">
                        <thead>
                            <tr>
                                <th className="pos">#</th>
                                <th>Team</th>
                                <th className="text-right wins-col">Wins</th>
                                <th className="text-right pts-col">Pts</th>
                                <th className="bar-col"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {infos.map(c => (
                                <tr key={c.classificationId}>
                                    <td className={`pos pos-${c.position}`}>{c.position}</td>
                                    <td>
                                        <Link to={"/teams/" + c.teamId} className="driver-cell">
                                            <span className="driver-name">{c.team.teamName}</span>
                                        </Link>
                                    </td>
                                    <td className="text-right text-muted">{c.wins}</td>
                                    <td className="text-right text-bold">{c.points}</td>
                                    <td className="bar-col">
                                        <div className="bar-wrap">
                                            <div className="bar" style={{ width: `${(c.points / maxPts) * 100}%` }} />
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}