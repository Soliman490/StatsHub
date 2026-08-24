import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MainLayout from './components/layout/MainLayout';
import DashboardPage from './pages/DashboardPage';
import MatchCenterPage from './pages/MatchCenterPage';
import MatchesPage from './pages/MatchesPage';
import TournamentsPage from './pages/TournamentsPage';
import TournamentDetailsPage from './pages/TournamentDetailsPage';
import ClubsPage from './pages/ClubsPage';
import ClubDetailsPage from './pages/ClubDetailsPage';
import PlayersPage from './pages/PlayersPage';
import PlayerDetailsPage from './pages/PlayerDetailsPage'; // ← NEW
import CoachesPage from './pages/CoachesPage';
import CoachDetailsPage from './pages/CoachDetailsPage';
import RefereesPage from './pages/RefereesPage';
import StadiumsPage from './pages/StadiumsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route path="/" element={<MainLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="match/:id" element={<MatchCenterPage />} />
          <Route path="matches" element={<MatchesPage />} />
          <Route path="tournaments" element={<TournamentsPage />} />
          <Route path="tournaments/:id" element={<TournamentDetailsPage />} />
          <Route path="clubs" element={<ClubsPage />} />
          <Route path="clubs/:clubId" element={<ClubDetailsPage />} />
          <Route path="players" element={<PlayersPage />} />
          <Route path="players/:id" element={<PlayerDetailsPage />} /> {/* ← NEW */}
          <Route path="coaches" element={<CoachesPage />} />
          <Route path="coaches/:coachId" element={<CoachDetailsPage />} />
          <Route path="referees" element={<RefereesPage />} />
          <Route path="stadiums" element={<StadiumsPage />} />

          <Route path="*" element={
            <div className="flex items-center justify-center h-full">
              <h2 className="text-2xl text-gray-400">404 - Page Coming Soon</h2>
            </div>
          } />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;