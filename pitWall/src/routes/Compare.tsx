import { useEffect, useMemo, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { get_all_drivers, get_drivers_championship, get_one_driver_and_results } from "../api/f1api";
import type { Driver, DriversChampionship, DriverSeason } from "../api/types";

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: CURRENT_YEAR - 1950 + 1 }, (_, i) => CURRENT_YEAR - i);

type SideState = {
    query: string;
    showDropdown: boolean;
    selectedId: string | null;
    season: DriverSeason | null;
    championship: DriversChampionship | null;
    loading: boolean;
    error: string | null;
};

const emptySide = (): SideState => ({
    query: "",
    showDropdown: false,
    selectedId: null,
    season: null,
    championship: null,
    loading: false,
    error: null,
});

function countPodiums(season: DriverSeason | null) {
    if (!season) return 0;
    return season.results.filter(r => r.result && r.result.finishingPosition <= 3).length;
}

export default function Compare() {
    const [year, setYear] = useState<number>(CURRENT_YEAR);
    const [left, setLeft] = useState<SideState>(emptySide());
    const [right, setRight] = useState<SideState>(emptySide());

    const leftPodiums = useMemo(() => countPodiums(left.season), [left.season]);
    const rightPodiums = useMemo(() => countPodiums(right.season), [right.season]);

    const bothSelected = left.season && right.season;

    const rows = bothSelected
        ? [
            { label: "Points", a: left.championship!.points, b: right.championship!.points },
            { label: "Victoires", a: left.championship!.wins, b: right.championship!.wins },
            { label: "Podiums", a: leftPodiums, b: rightPodiums },
            { label: "Position", a: left.championship!.position, b: right.championship!.position, lowerIsBetter: true },
        ]
        : [];

    return (
        <div className="compare-page">
            <div className="compare-header">
                <ComparePanel year={year} state={left} setState={setLeft} />
                <div className="compare-vs">VS</div>
                <ComparePanel year={year} state={right} setState={setRight} />
            </div>

            <div className="compare-year-select-wrap">
                <select className="season-select" value={year} onChange={e => setYear(Number(e.target.value))}>
                    {YEARS.map(y => (
                        <option key={y} value={y}>{y}</option>
                    ))}
                </select>
            </div>

            {bothSelected && !left.loading && !right.loading ? (
                <div className="standings-card compare-stats-card">
                    {rows.map(row => (
                        <CompareRow key={row.label} {...row} />
                    ))}
                </div>
            ) : (
                <p className="compare-status">Sélectionne deux pilotes pour comparer.</p>
            )}
        </div>
    );
}

function ComparePanel({ year, state, setState, }: { year: number; state: SideState; setState: Dispatch<SetStateAction<SideState>>; }) {
    const [matches, setMatches] = useState<Driver[]>([]);
    const [searching, setSearching] = useState(false);

    useEffect(() => {
        if (!state.query.trim()) {
            setMatches([]);
            return;
        }

        const timeout = setTimeout(() => {
            setSearching(true);
            get_all_drivers({ q: state.query })
                .then(setMatches)
                .catch(() => setMatches([]))
                .finally(() => setSearching(false));
        }, 300);

        return () => clearTimeout(timeout);
    }, [state.query]);

    async function selectDriver(driver: Driver) {
        setState(s => ({
            ...s,
            selectedId: driver.driverId,
            query: `${driver.name} ${driver.surname}`,
            showDropdown: false,
            loading: true,
            error: null,
        }));
        try {
            const season = await get_one_driver_and_results(driver.driverId, year);
            const championships = await get_drivers_championship(year);

            const driverChampionship = championships.find(c => c.driverId == driver.driverId);

            setState(s => ({ ...s, season: season, championship: driverChampionship ?? null, loading: false }));
        } catch {
            setState(s => ({ ...s, season: null, championship: null, loading: false, error: "Pas de données pour cette saison" }));
        }
    }

    async function refetchSeason(driverId: string) {
        setState(s => ({ ...s, loading: true, error: null }));
        try {
            const season = await get_one_driver_and_results(driverId, year);
            const championships = await get_drivers_championship(year);

            const driverChampionship = championships.find(c => c.driverId == driverId);
            setState(s => ({ ...s, season: season, championship: driverChampionship ?? null, loading: false }));
        } catch {
            setState(s => ({ ...s, season: null, championship: null, loading: false, error: "Pas de données pour cette saison" }));
        }
    }

    // Refetch quand l'année change, si un pilote est déjà sélectionné
    useEffect(() => {
        if (state.selectedId) refetchSeason(state.selectedId);
    }, [year]);

    const d = state.season?.driver;
    const team = state.season?.team;
    const age = d ? Math.floor((Date.now() - new Date(d.birthday).getTime()) / (365.25 * 24 * 3600 * 1000)) : null;

    return (
        <div className="compare-panel">
            <div className="compare-search-wrap">
                <input
                    className="compare-search"
                    placeholder="Chercher un pilote..."
                    value={state.query}
                    onChange={e => setState(s => ({ ...s, query: e.target.value, showDropdown: true }))}
                    onFocus={() => setState(s => ({ ...s, showDropdown: true }))}
                    onBlur={() => setTimeout(() => setState(s => ({ ...s, showDropdown: false })), 150)}
                />
                {state.showDropdown && state.query.trim() && (
                    <ul className="compare-dropdown">
                        {searching && <li className="compare-dropdown-status">Recherche...</li>}
                        {!searching && matches.length === 0 && (
                            <li className="compare-dropdown-status">Aucun résultat</li>
                        )}
                        {!searching &&
                            matches.map(m => (
                                <li key={m.driverId} onMouseDown={() => selectDriver(m)}>
                                    <span className="compare-dropdown-name">{m.name} {m.surname}</span>
                                    <span className="compare-dropdown-nat">{m.nationality}</span>
                                </li>
                            ))}
                    </ul>
                )}
            </div>

            {state.loading && <p className="compare-status">Chargement...</p>}
            {state.error && <p className="compare-status compare-status--error">{state.error}</p>}

            {d && team && !state.loading ? (
                <div className="compare-card">
                    <p className="compare-card-number">#{d.number}</p>
                    <h3 className="compare-card-name">{d.name} {d.surname}</h3>
                    <p className="compare-card-team">{team.teamName}</p>
                    <p className="compare-card-meta">{d.nationality} · {age} ans</p>
                </div>
            ) : (
                !state.loading &&
                !state.error && (
                    <div className="compare-card compare-card--empty">
                        <p>Choisis un pilote</p>
                    </div>
                )
            )}
        </div>
    );
}

function CompareRow({ label, a, b, lowerIsBetter }: { label: string; a: number; b: number; lowerIsBetter?: boolean }) {
    const aBetter = lowerIsBetter ? a > 0 && (b === 0 || a < b) : a > b;
    const bBetter = lowerIsBetter ? b > 0 && (a === 0 || b < a) : b > a;

    if (lowerIsBetter) {
        return (
            <div className="compare-row compare-row--rank">
                <span className={`compare-value ${aBetter ? "compare-value--lead" : ""}`}>P{a}</span>
                <span className="compare-label">{label}</span>
                <span className={`compare-value ${bBetter ? "compare-value--lead" : ""}`}>P{b}</span>
            </div>
        );
    }

    const max = Math.max(a, b, 1);
    const aPct = (a / max) * 100;
    const bPct = (b / max) * 100;

    return (
        <div className="compare-row">
            <div className="compare-bar-side compare-bar-side--left">
                <span className={`compare-value ${aBetter ? "compare-value--lead" : ""}`}>{a}</span>
                <div className="compare-bar-track compare-bar-track--left">
                    <div className={`compare-bar ${aBetter ? "compare-bar--lead" : ""}`} style={{ width: `${aPct}%` }} />
                </div>
            </div>
            <span className="compare-label">{label}</span>
            <div className="compare-bar-side compare-bar-side--right">
                <div className="compare-bar-track">
                    <div className={`compare-bar ${bBetter ? "compare-bar--lead" : ""}`} style={{ width: `${bPct}%` }} />
                </div>
                <span className={`compare-value ${bBetter ? "compare-value--lead" : ""}`}>{b}</span>
            </div>
        </div>
    );
}