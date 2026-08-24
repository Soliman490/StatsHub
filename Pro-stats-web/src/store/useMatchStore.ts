import { create } from 'zustand';

// بنعرف شكل الماتش عشان التايب سكريبت ميزعلش
interface Match {
  id: string;
  date: string;
  tournament: string;
  homeTeam: string;
  awayTeam: string;
  homeScore: string | number;
  awayScore: string | number;
  status: string;
}

// بنعرف شكل المخزن بتاعنا (فيه لستة الماتشات، ودالة الإضافة)
interface MatchStore {
  matches: Match[];
  addMatch: (match: Match) => void;
}

// ده المخزن بتاعنا!
export const useMatchStore = create<MatchStore>((set) => ({
  matches: [
    { id: '1', date: '10 July 2026', tournament: 'Premier League', homeTeam: 'Liverpool', awayTeam: 'Chelsea', homeScore: 2, awayScore: 0, status: 'Analyzed' },
    { id: '2', date: '11 July 2026', tournament: 'La Liga', homeTeam: 'Real Madrid', awayTeam: 'Barcelona', homeScore: 3, awayScore: 1, status: 'Analyzed' },
    { id: '3', date: '12 July 2026', tournament: 'Champions League', homeTeam: 'Man City', awayTeam: 'Bayern Munich', homeScore: '-', awayScore: '-', status: 'Pending' }
  ],
  
  // دالة الإضافة بتجيب الماتشات القديمة وتحط عليهم الماتش الجديد
  addMatch: (newMatch) => set((state) => ({ matches: [...state.matches, newMatch] }))
}));