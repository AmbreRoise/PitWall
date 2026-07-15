import type { ConstructorsChampionships, Driver, DriversChampionship, DriverSeason, getDriversProps, GetResultsProps, getTeamsProps, GetTracksProps, QualyResult, Race, RaceDetail, RaceResult, SessionResult, SprintQualyResult, SprintRaceResult, Team, Track } from "./types";

const apiBasename = "https://f1api.dev/api"

// ================ DRIVERS =================

export async function get_all_drivers(params?: getDriversProps) {
    // Construction de la query pour recherche par name ou surname
    let query = "";
    if (params?.q) {
        query = `/search?q=${params.q}`;
    }

    const res = await fetch(`${apiBasename}/drivers${query}`);

    if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg);
    }

    const json = await res.json();
    const drivers: Driver[] = json.drivers;
    return drivers;
}

export async function get_one_driver(driverId: string) {
    const res = await fetch(`${apiBasename}/drivers/${driverId}`);

    if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg);
    }

    const json = await res.json();
    const drivers: Driver[] = json.driver;
    return drivers[0];
}

export async function get_drivers(year?: number) {
    let url = `${apiBasename}/current/drivers`;

    if (year !== undefined) {
        url = `${apiBasename}/${year}/drivers`;
    }
    const res = await fetch(url);

    if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg);
    }

    const json = await res.json();
    const drivers: Driver[] = json.drivers;

    return drivers;
}

export async function get_one_driver_and_results(driverId: string, year?: number) {
    let url = `${apiBasename}/current/drivers/${driverId}`;

    if (year !== undefined) {
        url = `${apiBasename}/${year}/drivers/${driverId}`;
    }

    const res = await fetch(url);

    if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg);
    }

    const json = await res.json();
    const driverSeason: DriverSeason = {
        driver: json.driver,
        team: json.team,
        results: json.results
    }
    return driverSeason;
}


// ================ TEAMS =================

export async function get_all_teams(params?: getTeamsProps) {
    // Création de la query (recherche par nom de team)
    let query = "";
    if (params?.q) {
        query = `/search?q=${params.q}`;
    }

    const res = await fetch(`${apiBasename}/teams${query}`);

    if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg);
    }

    const json = await res.json();
    const teams: Team[] = json.teams;
    return teams;
}

export async function get_one_team(teamId: string) {
    const res = await fetch(`${apiBasename}/teams/${teamId}`);

    if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg);
    }

    const json = await res.json();
    const teams: Team[] = json.team;
    return teams[0];
}

export async function get_teams_of_year(year?: number) {
    let url = `${apiBasename}/current/teams`;

    if (year !== undefined) {
        url = `${apiBasename}/${year}/teams`;
    }

    const res = await fetch(url);

    if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg);
    }

    const json = await res.json();
    const teams: Team[] = json.teams;
    return teams;
}

export async function get_one_current_team(teamId: string) {
    const res = await fetch(`${apiBasename}/current/teams/${teamId}`);

    if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg);
    }

    const json = await res.json();
    const teams: Team[] = json.team;
    return teams[0];
}

export async function get_drivers_of_team(teamId: string, year?: number) {
    let url = `${apiBasename}/current/teams/${teamId}/drivers`;

    if (year !== undefined) {
        url = `${apiBasename}/${year}/teams/${teamId}/drivers`;
    }

    const res = await fetch(url);

    if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg);
    }

    const json = await res.json();
    const team: Team = json.team;
    const drivers: Driver[] = json.drivers.map((d: any) => d.driver);

    return { team, drivers };
}

// ================ STANDINGS =================

export async function get_drivers_championship(year?: number) {
    let url = `${apiBasename}/current/drivers-championship`;

    if (year !== undefined) {
        url = `${apiBasename}/${year}/drivers-championship`;
    }
    const res = await fetch(url);

    if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg);
    }

    const json = await res.json();
    const drivers_championship: DriversChampionship[] = json.drivers_championship;
    return drivers_championship;
}

export async function get_constructors_championship(year?: number) {
    let url = `${apiBasename}/current/constructors-championship`;

    if (year !== undefined) {
        url = `${apiBasename}/${year}/constructors-championship`;
    }

    const res = await fetch(url);

    if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg);
    }

    const json = await res.json();
    const constructors_championship: ConstructorsChampionships[] = json.constructors_championship;
    return constructors_championship;
}

// ================ TRACKS =================

export async function get_all_tracks(params?: GetTracksProps) {
    // Construction de la query (recherche par nom du circuit, pays ou ville)
    let query = "";
    if (params?.name) {
        query = `/search?q=${params.name}`;
    }
    else if (params?.country) {
        query = `/search?q=${params.country}`;
    }
    else if (params?.city) {
        query = `/search?q=${params.city}`;
    }


    const res = await fetch(`${apiBasename}/circuits${query}`);

    if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg);
    }

    const json = await res.json();
    const tracks: Track[] = json.circuits;
    return tracks;
}

export async function get_one_track(trackId: string) {
    const res = await fetch(`${apiBasename}/circuits/${trackId}`);

    if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg);
    }

    const json = await res.json();
    const tracks: Track[] = json.circuit;
    return tracks[0];
}


// ================ RACES =================

export async function get_races(year?: number) {
    let url = `${apiBasename}/current`;

    if (year !== undefined) {
        url = `${apiBasename}/${year}`;
    }

    const res = await fetch(url);

    if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg);
    }

    const json = await res.json();
    const races: Race[] = json.races;
    return races;
}

export async function get_race_of_year(year: number, round: number) {
    const res = await fetch(`${apiBasename}/${year}/${round}`);

    if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg);
    }

    const json = await res.json();
    const races: Race[] = json.race;
    return races[0];
}

export async function get_last_race() {
    const res = await fetch(`${apiBasename}/current/last`);

    if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg);
    }

    const json = await res.json();
    const races: Race[] = json.race;
    return races[0];
}

export async function get_next_race() {
    const res = await fetch(`${apiBasename}/current/next`);

    if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg);
    }

    const json = await res.json();
    const races: Race[] = json.race;
    return races[0];
}

// ================ RESULTS =================

export async function get_results_of_fp1_of_round(params?: GetResultsProps) {
    let url = ``;

    if (params !== undefined) {
        url = `${apiBasename}/${params.year}/${params.round}/fp1`
    }
    else {
        url = `${apiBasename}/current/last/fp1`
    }
    const res = await fetch(url);

    if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg);
    }

    const json = await res.json();
    const fp1Results: SessionResult[] = json.races.fp1Results.map((r: any) => ({
        id: r.fp1Id,
        driverId: r.driverId,
        teamId: r.teamId,
        time: r.time,
        driver: r.driver,
        team: r.team
    }));

    const raceDetail: RaceDetail = {
        round: json.races.round,
        url: json.races.url,
        raceId: json.races.raceId,
        raceName: json.races.raceName,
        circuit: json.races.circuit,
        fp1Date: json.races.fp1Date,
        fp1Time: json.races.fp1Time,
        fp1Results: fp1Results
    }

    return raceDetail;
}

export async function get_results_of_fp2_of_round(params?: GetResultsProps) {
    let url = ``;

    if (params !== undefined) {
        url = `${apiBasename}/${params.year}/${params.round}/fp2`
    }
    else {
        url = `${apiBasename}/current/last/fp2`
    }
    const res = await fetch(url);

    if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg);
    }

    const json = await res.json();
    const fp2Results: SessionResult[] = json.races.fp2Results.map((r: any) => ({
        id: r.fp2Id,
        driverId: r.driverId,
        teamId: r.teamId,
        time: r.time,
        driver: r.driver,
        team: r.team
    }));

    const raceDetail: RaceDetail = {
        round: json.races.round,
        url: json.races.url,
        raceId: json.races.raceId,
        raceName: json.races.raceName,
        circuit: json.races.circuit,
        fp2Date: json.races.fp2Date,
        fp2Time: json.races.fp2Time,
        fp2Results: fp2Results
    }

    return raceDetail;
}

export async function get_results_of_fp3_of_round(params?: GetResultsProps) {
    let url = ``;

    if (params !== undefined) {
        url = `${apiBasename}/${params.year}/${params.round}/fp3`
    }
    else {
        url = `${apiBasename}/current/last/fp3`
    }
    const res = await fetch(url);

    if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg);
    }

    const json = await res.json();
    const fp3Results: SessionResult[] = json.races.fp3Results.map((r: any) => ({
        id: r.fp3Id,
        driverId: r.driverId,
        teamId: r.teamId,
        time: r.time,
        driver: r.driver,
        team: r.team
    }));

    const raceDetail: RaceDetail = {
        round: json.races.round,
        url: json.races.url,
        raceId: json.races.raceId,
        raceName: json.races.raceName,
        circuit: json.races.circuit,
        fp3Date: json.races.fp3Date,
        fp3Time: json.races.fp3Time,
        fp3Results: fp3Results
    }

    return raceDetail;
}

export async function get_results_of_qualy_of_round(params?: GetResultsProps) {
    let url = ``;

    if (params !== undefined) {
        url = `${apiBasename}/${params.year}/${params.round}/qualy`
    }
    else {
        url = `${apiBasename}/current/last/qualy`
    }
    const res = await fetch(url);

    if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg);
    }

    const json = await res.json();
    const qualyResults: QualyResult[] = json.races.qualyResults.map((r: any) => ({
        id: r.classificationId,
        driverId: r.driverId,
        teamId: r.teamId,
        q1: r.q1,
        q2: r.q2,
        q3: r.q3,
        gridPosition: r.gridPosition,
        driver: r.driver,
        team: r.team
    }));

    const raceDetail: RaceDetail = {
        round: json.races.round,
        url: json.races.url,
        raceId: json.races.raceId,
        raceName: json.races.raceName,
        circuit: json.races.circuit,
        qualyDate: json.races.qualyDate,
        qualyTime: json.races.qualyTime,
        qualyResults: qualyResults
    }

    return raceDetail;
}

export async function get_results_of_race_of_round(params?: GetResultsProps) {
    let url = ``;

    if (params !== undefined) {
        url = `${apiBasename}/${params.year}/${params.round}/race`
    }
    else {
        url = `${apiBasename}/current/last/race`
    }
    const res = await fetch(url);

    if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg);
    }

    const json = await res.json();
    const raceResults: RaceResult[] = json.races.results;

    const raceDetail: RaceDetail = {
        round: json.races.round,
        url: json.races.url,
        raceId: json.races.raceId,
        raceName: json.races.raceName,
        circuit: json.races.circuit,
        raceDate: json.races.date,
        raceTime: json.races.time,
        raceResults: raceResults
    }

    return raceDetail;
}

export async function get_results_of_qualySprint_of_round(params?: GetResultsProps) {
    let url = ``;

    if (params !== undefined) {
        url = `${apiBasename}/${params.year}/${params.round}/sprint/qualy`
    }
    else {
        url = `${apiBasename}/current/last/sprint/qualy`
    }
    const res = await fetch(url);

    if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg);
    }

    const json = await res.json();
    const sprintQualyResults: SprintQualyResult[] = json.races.sprintQualyResults.map((r: any) => ({
        id: r.sprintQualyId,
        driverId: r.driverId,
        teamId: r.teamId,
        sq1: r.sq1,
        sq2: r.sq2,
        sq3: r.sq3,
        gridPosition: r.gridPosition,
        driver: r.driver,
        team: r.team
    }));

    const raceDetail: RaceDetail = {
        round: json.races.round,
        url: json.races.url,
        raceId: json.races.raceId,
        raceName: json.races.raceName,
        circuit: json.races.circuit,
        raceDate: json.races.date,
        raceTime: json.races.time,
        sprintQualyResults: sprintQualyResults
    }

    return raceDetail;
}

export async function get_results_of_raceSprint_of_round(params?: GetResultsProps) {
    let url = ``;

    if (params !== undefined) {
        url = `${apiBasename}/${params.year}/${params.round}/sprint/race`
    }
    else {
        url = `${apiBasename}/current/last/sprint/race`
    }
    const res = await fetch(url);

    if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg);
    }

    const json = await res.json();
    const sprintRaceResults: SprintRaceResult[] = json.races.sprintRaceResults.map((r: any) => ({
        id: r.sprintRaceId,
        driverId: r.driverId,
        teamId: r.teamId,
        position: r.position,
        gridPosition: r.gridPosition,
        points: r.points,
        driver: r.driver,
        team: r.team
    }));

    const raceDetail: RaceDetail = {
        round: json.races.round,
        url: json.races.url,
        raceId: json.races.raceId,
        raceName: json.races.raceName,
        circuit: json.races.circuit,
        raceDate: json.races.date,
        raceTime: json.races.time,
        sprintRaceResults: sprintRaceResults
    }

    return raceDetail;
}