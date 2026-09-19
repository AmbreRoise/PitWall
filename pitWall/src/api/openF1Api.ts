import type {
    OpenF1Session,
    OpenF1Driver,
    OpenF1Position,
    OpenF1Interval,
    OpenF1Lap,
    OpenF1Stint,
    OpenF1RaceControl,
    OpenF1Weather
} from "./types";

const apiBasename = "https://api.openf1.org/v1";

function buildQuery(params: Record<string, string | number | undefined>) {
    const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== "");
    if (entries.length === 0) return "";
    return "?" + entries.map(([k, v]) => `${k}=${encodeURIComponent(v as string | number)}`).join("&");
}

async function fetchJson<T>(url: string): Promise<T> {
    const res = await fetch(url);
    if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg);
    }
    return res.json();
}

// ================ SESSIONS =================

export async function get_sessions(params?: { year?: number, country_name?: string, session_name?: string, meeting_key?: number }) {
    const query = buildQuery(params ?? {});
    return fetchJson<OpenF1Session[]>(`${apiBasename}/sessions${query}`);
}

export async function get_latest_session() {
    const sessions = await fetchJson<OpenF1Session[]>(`${apiBasename}/sessions?session_key=latest`);
    return sessions[0] ?? null;
}

export function is_session_live(session: OpenF1Session, now: Date = new Date()) {
    const start = new Date(session.date_start);
    const end = new Date(session.date_end);
    return now >= start && now <= end;
}

export async function get_next_session(year: number = new Date().getUTCFullYear()) {
    const sessions = await get_sessions({ year });
    const now = new Date();
    const upcoming = sessions
        .filter(s => new Date(s.date_start) > now)
        .sort((a, b) => new Date(a.date_start).getTime() - new Date(b.date_start).getTime());
    return upcoming[0] ?? null;
}

// ================ DRIVERS =================

export async function get_session_drivers(sessionKey: number) {
    return fetchJson<OpenF1Driver[]>(`${apiBasename}/drivers?session_key=${sessionKey}`);
}

// ================ CLASSEMENT / ÉCARTS =================

export async function get_positions(sessionKey: number, sinceDate?: string) {
    const query = sinceDate ? `&date>${sinceDate}` : "";
    return fetchJson<OpenF1Position[]>(`${apiBasename}/position?session_key=${sessionKey}${query}`);
}

export async function get_intervals(sessionKey: number, sinceDate?: string) {
    const query = sinceDate ? `&date>${sinceDate}` : "";
    return fetchJson<OpenF1Interval[]>(`${apiBasename}/intervals?session_key=${sessionKey}${query}`);
}

// ================ TOURS =================

export async function get_laps(sessionKey: number, sinceDate?: string) {
    const query = sinceDate ? `&date_start>${sinceDate}` : "";
    return fetchJson<OpenF1Lap[]>(`${apiBasename}/laps?session_key=${sessionKey}${query}`);
}

// ================ STINTS / PNEUS =================

export async function get_stints(sessionKey: number) {
    return fetchJson<OpenF1Stint[]>(`${apiBasename}/stints?session_key=${sessionKey}`);
}

// ================ DIRECTION DE COURSE =================

export async function get_race_control(sessionKey: number, sinceDate?: string) {
    const query = sinceDate ? `&date>${sinceDate}` : "";
    return fetchJson<OpenF1RaceControl[]>(`${apiBasename}/race_control?session_key=${sessionKey}${query}`);
}

// ================ MÉTÉO =================

export async function get_weather(sessionKey: number, sinceDate?: string) {
    const query = sinceDate ? `&date>${sinceDate}` : "";
    return fetchJson<OpenF1Weather[]>(`${apiBasename}/weather?session_key=${sessionKey}${query}`);
}