import { useEffect, useState } from "react";
import { type DriversChampionship, type ConstructorsChampionships } from "../api/types";
import { get_constructors_championship, get_drivers_championship } from "../api/f1api";
import { Link } from "react-router";

export default function Standings() {
    /*
    TODO : 
    - rajouter select pour la saison à voir
    - "menu" pour choisir si visionnage du drivers ou contructors championship
    */

    return (
        <div id="info">
            <h1>Standings</h1>
            <DriversChampionship />
            <ConstructorsChampionship />
        </div>
    );
}

function DriversChampionship() {
    const [infos, setInfos] = useState<DriversChampionship[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>("");

    async function loadInfos() {
        setLoading(true);

        try {
            const data = await get_drivers_championship();
            setInfos(data);
        }
        catch (Error) {
            setError("Error while loading drivers championship.");
        }

        setLoading(false);
    }

    useEffect(() => {
        loadInfos();
    }, []);

    const maxPts = infos[0]?.points ?? 1;

    return (
        <div className="standings-card">
            <div className="standings-card-header">
                <span>Drivers championship</span>
            </div>

            {error && <p className="standings-error">{error}</p>}

            {loading ? (
                <p className="standings-loading">Loading...</p>
            ) : (
                <table className="standings-table">
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Driver</th>
                            <th>Team</th>
                            <th className="text-right">Wins</th>
                            <th className="text-right">Pts</th>
                            <th className="bar-col"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {infos.map(d => (
                            <tr key={d.classificationId}>
                                <td className={`pos pos-${d.position}`}>{d.position}</td>
                                <td>
                                    <Link to={"/drivers/" + d.driverId} className="driver-cell">
                                        <span className="driver-name">{d.driver.name} {d.driver.surname}</span>
                                        <span className="driver-short">{d.driver.shortName} · {d.driver.number}</span>
                                    </Link>
                                </td>
                                <td>
                                    <span className="team-badge">{d.team.teamName}</span>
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
            )}
        </div>
    );
}

function ConstructorsChampionship() {
    const [infos, setInfos] = useState<ConstructorsChampionships[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>("");

    async function loadInfos() {
        setLoading(true);

        try {
            const data = await get_constructors_championship();
            setInfos(data);
        }
        catch (Error) {
            setError("Error while loading drivers championship.");
        }

        setLoading(false);
    }

    useEffect(() => {
        loadInfos();
    }, []);

    const maxPts = infos[0]?.points ?? 1;

    return (
        <div className="standings-card">
            <div className="standings-card-header">
                <span>Constructors championship</span>
            </div>

            {error && <p className="standings-error">{error}</p>}

            {loading ? (
                <p className="standings-loading">Loading...</p>
            ) : (
                <table className="standings-table">
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Team</th>
                            <th className="text-right">Wins</th>
                            <th className="text-right">Pts</th>
                            <th className="bar-col"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {infos.map(c => (
                            <tr key={c.classificationId}>
                                <td className={`pos pos-${c.position}`}>{c.position}</td>
                                <td>
                                    <Link to={"/team/" + c.teamId} className="driver-cell">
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
            )}
        </div>
    );
}