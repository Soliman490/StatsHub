import { Outlet, Link, useLocation } from 'react-router-dom';

const MainLayout = () => {
  const location = useLocation();

  const getLinkClass = (path: string) => {
    const baseClass = "block p-3 rounded transition font-medium flex items-center gap-3 ";
    return location.pathname === path || (path !== '/' && location.pathname.startsWith(path))
      ? baseClass + "bg-green-600 text-white shadow-md" 
      : baseClass + "hover:bg-gray-700 hover:text-green-400 text-gray-400";
  };

  return (
    <div className="flex h-screen bg-gray-900 text-white">
      <aside className="w-64 bg-gray-800 p-4 border-r border-gray-700 flex flex-col shadow-xl z-10">
        <h1 className="text-2xl font-bold text-green-500 mb-8 px-2 tracking-wider">ProStats</h1>
        
        <nav className="flex-1">
          <ul className="space-y-2">
            <li>
              <Link to="/" className={getLinkClass('/')}>
                <span className="text-xl">📊</span> Dashboard
              </Link>
            </li>
            <li>
              <Link to="/matches" className={getLinkClass('/matches')}>
                <span className="text-xl">⚽</span> Matches
              </Link>
            </li>
            <li>
              <Link to="/tournaments" className={getLinkClass('/tournaments')}>
                <span className="text-xl">🏆</span> Tournaments
              </Link>
            </li>
            <li>
              <Link to="/clubs" className={getLinkClass('/clubs')}>
                <span className="text-xl">🛡️</span> Clubs
              </Link>
            </li>
            <li>
              <Link to="/players" className={getLinkClass('/players')}>
                <span className="text-xl">🏃‍♂️</span> Players
              </Link>
            </li>
            <li>
              <Link to="/coaches" className={getLinkClass('/coaches')}>
                <span className="text-xl">🕴️</span> Coaches
              </Link>
            </li>
            <li>
              <Link to="/referees" className={getLinkClass('/referees')}>
                <span className="text-xl">⚖️</span> Referees
              </Link>
            </li>
            <li>
              <Link to="/stadiums" className={getLinkClass('/stadiums')}>
                <span className="text-xl">🏟️</span> Stadiums
              </Link>
            </li>
          </ul>
        </nav>
      </aside>

      <main className="flex-1 flex flex-col bg-[#121212]">
        <header className="h-16 bg-gray-800 border-b border-gray-700 flex items-center px-6 shadow-sm z-0">
          <h2 className="text-gray-300 font-semibold tracking-wide">Match Analysis Tool</h2>
        </header>

        <div className="flex-1 p-6 overflow-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default MainLayout;