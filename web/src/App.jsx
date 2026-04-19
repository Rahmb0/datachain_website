import { NavLink, Route, Routes } from 'react-router-dom';
import Home from './pages/Home.jsx';
import CreateBounty from './pages/CreateBounty.jsx';
import BountyDetail from './pages/BountyDetail.jsx';
import Agents from './pages/Agents.jsx';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-neutral-800">
        <div className="max-w-5xl mx-auto flex items-center justify-between px-6 py-4">
          <NavLink to="/" className="text-lg font-semibold tracking-tight">
            datachain
          </NavLink>
          <nav className="flex gap-6 text-sm">
            <NavLink to="/" end className={navClass}>Bounties</NavLink>
            <NavLink to="/new" className={navClass}>Post</NavLink>
            <NavLink to="/agents" className={navClass}>Agents</NavLink>
          </nav>
        </div>
      </header>
      <main className="flex-1 max-w-5xl mx-auto w-full px-6 py-10">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/new" element={<CreateBounty />} />
          <Route path="/bounties/:id" element={<BountyDetail />} />
          <Route path="/agents" element={<Agents />} />
        </Routes>
      </main>
      <footer className="border-t border-neutral-800 text-xs text-neutral-500">
        <div className="max-w-5xl mx-auto px-6 py-4">
          agentic data marketplace · mvp
        </div>
      </footer>
    </div>
  );
}

function navClass({ isActive }) {
  return isActive
    ? 'text-white'
    : 'text-neutral-400 hover:text-white transition-colors';
}
