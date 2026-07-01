import { useEffect, useState } from "react"
import { Link, useParams } from "react-router"
import { get_one_team, get_drivers_of_team } from "../api/f1api"
import type { Driver, Team as TeamType } from "../api/types"

const currentYear = new Date().getFullYear();

export default function Team() {
    const { team_id } = useParams<{ team_id: string }>()
    const [team, setTeam] = useState<TeamType | null>(null)
    const [drivers, setDrivers] = useState<Driver[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (!team_id) return

        setLoading(true)
        setError(null)

        Promise.all([
            get_one_team(team_id),
            get_drivers_of_team(team_id).then((res) => res.drivers).catch(() => []),
        ])
            .then(([teamData, driversData]) => {
                setTeam(teamData)
                setDrivers(driversData)
            })
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false))
    }, [team_id])

    if (loading) return <p>Chargement...</p>
    if (error) return <p className="teams-status--error">{error}</p>
    if (!team) return <p>Team introuvable</p>

    return (
        <div className="team-detail">
            <div className="team-detail-header">
                <div>
                    <h2>{team.teamName}</h2>
                    <p className="team-detail-subtitle">
                        {team.teamNationality} — depuis {team.firstAppeareance}
                    </p>
                </div>
                <a href={team.url} target="_blank" rel="noreferrer">
                    Wikipedia
                </a>
            </div>

            <div className="team-detail-stats">
                <div className="team-stat-card">
                    <p className="team-stat-label">Titres constructeurs</p>
                    <p className="team-stat-value">{team.constructorsChampionships}</p>
                </div>
                <div className="team-stat-card">
                    <p className="team-stat-label">Titres pilotes</p>
                    <p className="team-stat-value">{team.driversChampionships}</p>
                </div>
                {team.position !== undefined && (
                    <div className="team-stat-card">
                        <p className="team-stat-label">Classement actuel</p>
                        <p className="team-stat-value">{team.position}</p>
                    </div>
                )}
            </div>

            {drivers.length > 0 && (
                <>
                    <p className="team-drivers-title">Pilotes actuels</p>
                    <div className="team-drivers-grid">
                        {drivers.map((driver) => (
                            <Link
                                key={driver.driverId}
                                to={`/drivers/${driver.driverId}/${currentYear}`}
                                className="team-driver-card"
                            >
                                <p className="team-driver-name">
                                    {driver.name} {driver.surname}
                                </p>
                                <p className="team-driver-meta">
                                    #{driver.number} — {driver.nationality}
                                </p>
                            </Link>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}