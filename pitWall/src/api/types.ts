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