import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router'
import './index.css'
import Root from './routes/root.tsx'

import Standings from './routes/Standings.tsx'
import Compare from './routes/Compare.tsx'
import Races from './routes/Races.tsx'
import Round from './routes/Round.tsx'
import Drivers from './routes/Drivers.tsx'
import Driver from './routes/Driver.tsx'
import Teams from './routes/Teams.tsx'
import Team from './routes/Team.tsx'
import Tracks from './routes/Tracks.tsx'
import Track from './routes/Track.tsx'
import Live from './routes/Live.tsx'

const root = document.getElementById("root")!;

createRoot(root).render(
  <BrowserRouter basename={import.meta.env.BASE_URL}>
    <Routes>
      <Route path="/" element={<Root />}>
        <Route index element={<Navigate to="/standings" replace />} />

        <Route path='standings' element={<Standings />} />

        <Route path='races' element={<Races />}>
          <Route index element={<p>Choose a race from the list</p>} />
          <Route path=':round' element={<Round />} />
        </Route>

        <Route path='compare' element={<Compare />} />

        <Route path='drivers' element={<Drivers />}>
          <Route index element={<p>Choose a driver from the list</p>} />
          <Route path=':driver_id/:year?' element={<Driver />} />
        </Route>

        <Route path='teams' element={<Teams />}>
          <Route index element={<p>Choose a team from the list</p>} />
          <Route path=':team_id' element={<Team />} />
        </Route>

        <Route path='tracks' element={<Tracks />} />
        <Route path='tracks/:track_id' element={<Track />} />

        <Route path='live' element={<Live />} />
      </Route>
    </Routes>
  </BrowserRouter>
);
