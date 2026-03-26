import { NavLink, Outlet } from 'react-router';

export default function Root() {
    return (<>
        <header>
            <ul>
                <li><NavLink to="/standings">Standings</NavLink></li>
                <li><NavLink to="/races">Races</NavLink></li>
                <li><NavLink to="/compare">Compare</NavLink></li>
                <li><NavLink to="/drivers">Drivers</NavLink></li>
                <li><NavLink to="/teams">Teams</NavLink></li>
                <li><NavLink to="/tracks">Tracks</NavLink></li>
                <li><NavLink to="/live">Live</NavLink></li>
            </ul>
        </header>
        <main>
            <Outlet />
        </main>
        <footer>
            <em>Made with React & React Router</em>
        </footer>
    </>);
}
