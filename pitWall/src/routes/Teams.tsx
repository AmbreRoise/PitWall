import { useEffect, useState } from "react"
import { NavLink, Outlet } from "react-router"
import { get_all_teams } from "../api/f1api"
import type { Team } from "../api/types"

export default function Teams() {
    const [teams, setTeams] = useState<Team[]>([])
    const [search, setSearch] = useState("")
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        setError(null)
        setLoading(true)
        get_all_teams(search ? { q: search } : undefined)
            .then(setTeams)
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false))
    }, [search])

    return (
        <div className="teams-layout">
            <aside className="teams-sidebar">
                <input
                    type="text"
                    placeholder="Rechercher une team"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="teams-search"
                />

                {error && <p className="teams-status teams-status--error">{error}</p>}

                {!loading ?
                    <ul className="teams-list">
                        {teams.map((team) => (
                            <li key={team.teamId}>
                                <NavLink
                                    to={`/teams/${team.teamId}`}
                                    className={({ isActive }) =>
                                        isActive ? "teams-list-item teams-list-item--active" : "teams-list-item"
                                    }
                                >
                                    <span className="teams-list-item-name">{team.teamName}</span>
                                    <span className="teams-list-item-nat">{team.teamNationality}</span>
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                    :
                    <p className="teams-status">Chargement...</p>
                }
            </aside>

            <section className="teams-detail">
                <Outlet />
            </section>
        </div>
    );
}