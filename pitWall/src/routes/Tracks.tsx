import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { get_all_tracks } from "../api/f1api";
import type { Track } from "../api/types";

export default function Tracks() {
    const [tracks, setTracks] = useState<Track[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [nameQuery, setNameQuery] = useState("");
    const [countryFilter, setCountryFilter] = useState("");
    const [cityFilter, setCityFilter] = useState("");

    useEffect(() => {
        setLoading(true);
        setError(null);

        get_all_tracks()
            .then(setTracks)
            .catch(() => setError("Impossible de charger les circuits."))
            .finally(() => setLoading(false));
    }, []);

    // Listes déduites des données chargées, triées alphabétiquement
    const countries = useMemo(
        () => [...new Set(tracks.map((t) => t.country))].filter(Boolean).sort(),
        [tracks]
    );

    const cities = useMemo(() => {
        const pool = countryFilter
            ? tracks.filter((t) => t.country === countryFilter)
            : tracks;
        return [...new Set(pool.map((t) => t.city))].filter(Boolean).sort();
    }, [tracks, countryFilter]);

    // Si le pays change et que la ville sélectionnée n'existe plus dans ce pays, on la reset
    useEffect(() => {
        if (cityFilter && !cities.includes(cityFilter)) {
            setCityFilter("");
        }
    }, [cities, cityFilter]);

    const filteredTracks = useMemo(() => {
        const q = nameQuery.trim().toLowerCase();
        return tracks.filter((t) => {
            const matchesName = !q || t.circuitName.toLowerCase().includes(q);
            const matchesCountry = !countryFilter || t.country === countryFilter;
            const matchesCity = !cityFilter || t.city === cityFilter;
            return matchesName && matchesCountry && matchesCity;
        });
    }, [tracks, nameQuery, countryFilter, cityFilter]);

    const hasActiveFilters = nameQuery || countryFilter || cityFilter;

    return (
        <div className="tracks-page">
            <div className="tracks-header">
                <h1>Circuits</h1>
                <input
                    className="tracks-search"
                    type="search"
                    placeholder="Rechercher un circuit..."
                    value={nameQuery}
                    onChange={(e) => setNameQuery(e.target.value)}
                />
            </div>

            <div className="tracks-filters">
                <select
                    className="season-select"
                    value={countryFilter}
                    onChange={(e) => setCountryFilter(e.target.value)}
                >
                    <option value="">Tous les pays</option>
                    {countries.map((c) => (
                        <option key={c} value={c}>{c}</option>
                    ))}
                </select>

                <select
                    className="season-select"
                    value={cityFilter}
                    onChange={(e) => setCityFilter(e.target.value)}
                >
                    <option value="">Toutes les villes</option>
                    {cities.map((c) => (
                        <option key={c} value={c}>{c}</option>
                    ))}
                </select>

                {hasActiveFilters && (
                    <button
                        className="small secondary"
                        onClick={() => {
                            setNameQuery("");
                            setCountryFilter("");
                            setCityFilter("");
                        }}
                    >
                        Réinitialiser
                    </button>
                )}

                {!loading && (
                    <span className="tracks-count">
                        {filteredTracks.length} circuit{filteredTracks.length > 1 ? "s" : ""}
                    </span>
                )}
            </div>

            {loading && <p className="tracks-status">Chargement des circuits...</p>}
            {error && <p className="tracks-status tracks-status--error">{error}</p>}

            {!loading && !error && (
                <div className="tracks-grid">
                    {filteredTracks.map((track) => (
                        <Link
                            key={track.circuitId}
                            to={`/tracks/${track.circuitId}`}
                            className="track-card"
                        >
                            <p className="track-card-name">{track.circuitName}</p>
                            <p className="track-card-meta">
                                {track.city}, {track.country}
                            </p>
                            <div className="track-card-badges">
                                <span className="track-badge">{track.numberOfCorners} virages</span>
                            </div>
                        </Link>
                    ))}
                    {filteredTracks.length === 0 && (
                        <p className="tracks-status">Aucun circuit ne correspond à ces filtres.</p>
                    )}
                </div>
            )}
        </div>
    );
}