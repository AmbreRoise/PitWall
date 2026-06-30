import { useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router";
import { get_all_drivers } from "../api/f1api";
import type { Driver } from "../api/types";

export default function Drivers() {
    const [drivers, setDrivers] = useState<Driver[]>([]);
    const [query, setQuery] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const timeout = setTimeout(() => {
            setLoading(true);
            setError(null);

            get_all_drivers(query ? { q: query } : undefined)
                .then(setDrivers)
                .catch(() => setError("Impossible de charger les pilotes"))
                .finally(() => setLoading(false));
        }, 300);

        return () => clearTimeout(timeout);
    }, [query]);

    return (
        <div className="drivers-layout">
            <aside className="drivers-sidebar">
                <input
                    className="drivers-search"
                    type="text"
                    placeholder="Rechercher un pilote..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />

                {error && <p className="drivers-status drivers-status--error">{error}</p>}
                {!loading && !error && drivers.length === 0 && (
                    <p className="drivers-status">Aucun pilote trouvé</p>
                )}

                {loading ?
                    <p className="drivers-status">Chargement...</p>
                    :
                    <ul className="drivers-list">
                        {drivers.map((driver) => (
                            <li key={driver.driverId}>
                                <NavLink
                                    to={`/drivers/${driver.driverId}`}
                                    className={({ isActive }) =>
                                        "drivers-list-item" + (isActive ? " drivers-list-item--active" : "")
                                    }
                                >
                                    <span className="drivers-list-item-name">
                                        {driver.name} {driver.surname}
                                    </span>
                                    <span className="drivers-list-item-nat">{driver.nationality}</span>
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                }
            </aside>

            <div className="drivers-detail">
                <Outlet />
            </div>
        </div>
    );
}