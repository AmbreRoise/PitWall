export type Driver = {
    driverId: string,
    name: string,
    surname: string,
    nationality: string,
    birthday: string,
    number: number,
    shortName: string,
    url: string,
    teamId?: string,
    points?: number,
    position?: number,
    wins?: number
}

export type getDriversProps = {
    q?: string
}

export type Team = {
    teamId: string,
    teamName: string,
    teamNationality: string,
    firstAppeareance: number,
    constructorsChampionships: number,
    driversChampionships: number,
    url: string,
    wins?: number,
    position?: number,
    points?: number
}

export type getTeamsProps = {
    q?: string
}

export type DriversChampionship = {
    classificationId: number,
    driverId: string,
    teamId: string,
    points: number,
    position: number,
    wins: number,
    driver: Driver,
    team: Team
}

export type ConstructorsChampionships = {
    classificationId: number,
    teamId: string,
    points: number,
    position: number,
    wins: number,
    team: Team
}

export type Track = {
    circuitId: string,
    circuitName: string,
    country: string,
    city: string,
    circuitLength: number,
    lapRecord: string,
    firstParticipationYear: number,
    numberOfCorners: number,
    fastestLapDriverId: string,
    fastestLapTeamId: string,
    fastestLapYear: number,
    url: string
}

export type GetTracksProps = {
    name?: string,
    country?: string,
    city?: string
}

export type Race = {
    raceId: string,
    championshipId: string,
    raceName: string,
    schedule: {
        race: SessionSchedule,
        qualy: SessionSchedule,
        fp1: SessionSchedule,
        fp2: SessionSchedule,
        fp3: SessionSchedule,
        sprintQualy: SessionSchedule,
        sprintRace: SessionSchedule,
    },
    laps: number,
    round: number,
    url: string,
    fast_lap: {
        fast_lap: string,
        fast_lap_driver_id: string,
        fast_lap_team_id: string,
    },
    circuit: Track,
    winner: Driver,
    teamWinner: Team
}

export type SessionSchedule = {
    date: string,
    time: string
}

export type SessionResult = {
    sessionResultId: number,
    driverId: string,
    teamId: string,
    time: string,
    driver: Driver,
    team: Team
}

export type QualyResult = {
    id: number,
    driverId: string,
    teamId: string,
    q1: string,
    q2: string,
    q3: string,
    gridPosition: number,
    driver: Driver,
    team: Team
}

export type RaceResult = {
    position: number,
    points: number,
    grid: number,
    time: string | null,
    fastLap: string | null,
    retired: string | null,
    driver: Driver,
    team: Team
}

export type SprintQualyResult = {
    id: number,
    driverId: string,
    teamId: string,
    sq1: string,
    sq2: string,
    sq3: string,
    gridPosition: number,
    driver: Driver,
    team: Team
}

export type SprintRaceResult = {
    id: number,
    driverId: string,
    teamId: string,
    position: number,
    gridPosition: number,
    points: number,
    driver: Driver,
    team: Team
}

export type RaceDetail = {
    round: string,
    url: string,
    raceId: string,
    raceName: string,
    circuit: Track,
    fp1Date?: string,
    fp1Time?: string,
    fp2Date?: string,
    fp2Time?: string,
    fp3Date?: string,
    fp3Time?: string,
    qualyDate?: string,
    qualyTime?: string,
    raceDate?: string,
    raceTime?: string,
    sprintDate?: string,
    sprintTime?: string,
    fp1Results?: SessionResult[],
    fp2Results?: SessionResult[],
    fp3Results?: SessionResult[],
    qualyResults?: QualyResult[],
    raceResults?: RaceResult[],
    sprintQualyResults?: SprintQualyResult[],
    sprintRaceResults?: SprintRaceResult[]
}

export type GetResultsProps = {
    year: number,
    round: number
}

export type DriverSeasonResult = {
    race: {
        raceId: string,
        name: string,
        round: number,
        date: string,
        circuit: {
            circuitId: string,
            name: string,
            country: string,
            city: string,
            length: number,
            lapRecord: string,
            firstParticipationYear: number,
            numberOfCorners: number,
            fastestLapDriverId: string,
            fastestLapTeamId: string,
            fastestLapYear: number,
        }
    },
    result: DriverRaceResult | null,
    sprintResult: DriverRaceResult | null,
}

export type DriverRaceResult = {
    finishingPosition: number,
    gridPosition: number,
    raceTime: string | null,
    pointsObtained: number,
    retired: string | null,
}

export type DriverSeason = {
    driver: Driver,
    team: Team,
    results: DriverSeasonResult[]
}

export type OpenF1Session = {
    session_key: number,
    meeting_key: number,
    session_name: string,
    session_type: string,
    date_start: string,
    date_end: string,
    gmt_offset: string,
    year: number,
    location: string,
    country_name: string,
    circuit_short_name: string
}

export type OpenF1Driver = {
    session_key: number,
    meeting_key: number,
    driver_number: number,
    broadcast_name: string,
    full_name: string,
    name_acronym: string,
    team_name: string,
    team_colour: string,
    headshot_url: string,
    country_code: string
}

export type OpenF1Position = {
    date: string,
    session_key: number,
    meeting_key: number,
    driver_number: number,
    position: number
}

export type OpenF1Interval = {
    date: string,
    session_key: number,
    meeting_key: number,
    driver_number: number,
    gap_to_leader: number | "+1 LAP" | null,
    interval: number | "+1 LAP" | null
}

export type OpenF1Lap = {
    session_key: number,
    meeting_key: number,
    driver_number: number,
    lap_number: number,
    date_start: string,
    lap_duration: number | null,
    duration_sector_1: number | null,
    duration_sector_2: number | null,
    duration_sector_3: number | null,
    is_pit_out_lap: boolean
}

export type OpenF1Stint = {
    session_key: number,
    meeting_key: number,
    driver_number: number,
    stint_number: number,
    compound: "SOFT" | "MEDIUM" | "HARD" | "INTERMEDIATE" | "WET",
    lap_start: number,
    lap_end: number,
    tyre_age_at_start: number
}

export type OpenF1RaceControl = {
    date: string,
    session_key: number,
    meeting_key: number,
    category: string,
    flag: string | null,
    scope: string | null,
    sector: number | null,
    driver_number: number | null,
    lap_number: number | null,
    message: string
}

export type OpenF1Weather = {
    date: string,
    session_key: number,
    meeting_key: number,
    air_temperature: number,
    track_temperature: number,
    humidity: number,
    pressure: number,
    rainfall: number,
    wind_direction: number,
    wind_speed: number
}

export type LiveDriverRow = {
    driver: OpenF1Driver,
    position: number | null,
    gapToLeader: number | "+1 LAP" | null,
    interval: number | "+1 LAP" | null,
    lastLapDuration: number | null,
    compound: OpenF1Stint["compound"] | null,
    stintCount: number
}