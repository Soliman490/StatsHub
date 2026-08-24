import { create } from 'zustand';

interface AppStore {
  tournaments: any[]; addTournament: (t: any) => void;
  clubs: any[]; addClub: (c: any) => void;
  players: any[]; addPlayer: (p: any) => void;
  referees: any[]; addReferee: (r: any) => void;
  stadiums: any[]; addStadium: (s: any) => void;
}

export const useAppStore = create<AppStore>((set) => ({
  tournaments: [
    { id: '1', name: 'Premier League', region: 'England', season: '2025/2026', matchesCount: 380, status: 'Active' },
    { id: '2', name: 'Champions League', region: 'Europe', season: '2025/2026', matchesCount: 125, status: 'Active' },
  ],
  addTournament: (newT) => set((state) => ({ tournaments: [...state.tournaments, newT] })),

  clubs: [
    { id: '1', name: 'Liverpool FC', shortName: 'LIV', league: 'Premier League', analyzedMatches: 12 },
    { id: '2', name: 'Chelsea FC', shortName: 'CHE', league: 'Premier League', analyzedMatches: 10 },
  ],
  addClub: (newC) => set((state) => ({ clubs: [...state.clubs, newC] })),

  // 3. اللاعبين
  players: [
    { id: '1', name: 'Mohamed Salah', number: 11, position: 'RW', team: 'Liverpool FC', matches: 35, goals: 22, nationality: 'Egypt', birthDate: '1992-06-15', age: 34, preferredFoot: 'Left' },
    { id: '2', name: 'Cole Palmer', number: 20, position: 'AM', team: 'Chelsea FC', matches: 33, goals: 19, nationality: 'England', birthDate: '2002-05-06', age: 24, preferredFoot: 'Left' },
  ],
  addPlayer: (newPlayer) => set((state) => ({ players: [...state.players, newPlayer] })),
 
  referees: [
    { id: '1', name: 'Michael Oliver', matches: 25, avgYellows: 3.4, avgReds: 0.1 },
    { id: '2', name: 'Anthony Taylor', matches: 28, avgYellows: 4.1, avgReds: 0.2 },
  ],
  addReferee: (newR) => set((state) => ({ referees: [...state.referees, newR] })),

  stadiums: [
    { id: '1', name: 'Anfield', city: 'Liverpool', capacity: '61,276', homeTeam: 'Liverpool FC' },
    { id: '2', name: 'Stamford Bridge', city: 'London', capacity: '40,341', homeTeam: 'Chelsea FC' },
  ],
  addStadium: (newS) => set((state) => ({ stadiums: [...state.stadiums, newS] })),
}));