import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { get_one_track, get_one_driver, get_one_team } from "../api/f1api";
import type { Track, Driver, Team } from "../api/types";

export default function TrackDetail() {
    const { track_id } = useParams<{ track_id: string }>();
    const [track, setTrack] = useState<Track | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [recordDriver, setRecordDriver] = useState<Driver | null>(null);
    const [recordTeam, setRecordTeam] = useState<Team | null>(null);
    const [loadingDriver, setLoadingDriver] = useState(true);
    const [loadingTeam, setLoadingTeam] = useState(true);

    useEffect(() => {
        if (!track_id) return;

        setLoading(true);
        setError(null);
        setTrack(null);
        setRecordDriver(null);
        setRecordTeam(null);

        get_one_track(track_id)
            .then(setTrack)
            .catch(() => setError("Impossible de charger ce circuit."))
            .finally(() => setLoading(false));
    }, [track_id]);

    // Fastest driver and team
    useEffect(() => {
        if (!track?.fastestLapDriverId) return;
        setLoadingDriver(true);
        get_one_driver(track.fastestLapDriverId)
            .then(setRecordDriver)
            .catch(() => { setRecordDriver(null) })
            .finally(() => setLoadingDriver(false));
    }, [track_id, track?.fastestLapDriverId]);

    useEffect(() => {
        if (!track?.fastestLapTeamId) return;
        setLoadingTeam(true);
        get_one_team(track.fastestLapTeamId)
            .then(setRecordTeam)
            .catch(() => { setRecordTeam(null) })
            .finally(() => setLoadingTeam(false));
    }, [track_id, track?.fastestLapTeamId]);

    if (loading) return <p className="tracks-status">Chargement...</p>;
    if (error) return <p className="tracks-status tracks-status--error">{error}</p>;
    if (!track) return null;

    return (
        <div className="track-detail">
            <Link to="/tracks" className="track-detail-back">
                &larr; Retour aux circuits
            </Link>

            <div className="track-detail-header">
                <div>
                    <h2>{track.circuitName}</h2>
                    <p className="track-detail-subtitle">
                        {track.city}, {track.country}
                    </p>
                </div>
                {track.url && (
                    <a href={track.url} target="_blank" rel="noreferrer">
                        Wikipedia
                    </a>
                )}
            </div>

            <div className="track-detail-stats">
                <div className="track-stat-card">
                    <p className="track-stat-label">Longueur</p>
                    <p className="track-stat-value">{track.circuitLength} km</p>
                </div>
                <div className="track-stat-card">
                    <p className="track-stat-label">Virages</p>
                    <p className="track-stat-value">{track.numberOfCorners}</p>
                </div>
                <div className="track-stat-card">
                    <p className="track-stat-label">Record du tour</p>
                    <p className="track-stat-value">{track.lapRecord}</p>
                </div>
                <div className="track-stat-card">
                    <p className="track-stat-label">1re apparition</p>
                    <p className="track-stat-value">{track.firstParticipationYear}</p>
                </div>
            </div>

            {loadingDriver && loadingTeam ?
                <p className="tracks-status">Chargement du record...</p>
                :
                (recordDriver || recordTeam) && (
                    <div className="track-record-block">
                        <p className="track-record-label">Détenteur du record</p>
                        <p className="track-record-value">
                            {recordDriver && (
                                <Link to={`/drivers/${recordDriver.driverId}/${track.fastestLapYear}`}>
                                    {recordDriver.name} {recordDriver.surname}
                                </Link>
                            )}
                            {recordDriver && recordTeam && " — "}
                            {recordTeam && (
                                <Link to={`/teams/${recordTeam.teamId}`}>{recordTeam.teamName}</Link>
                            )}
                            {track.fastestLapYear && `, ${track.fastestLapYear}`}
                        </p>
                    </div>
                )
            }
        </div>
    );
}