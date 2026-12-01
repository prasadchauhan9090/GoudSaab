import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogIn, LogOut } from 'lucide-react';
import HomePage from './pages/HomePage';
import SellerLogin from './pages/SellerLogin';
import SellerDashboard from './pages/SellerDashboard';
import { useSeller, clearSeller, initials } from './lib/auth';

function Header() {
  const seller = useSeller();
  const navigate = useNavigate();

  const logout = () => {
    clearSeller();
    navigate('/dashboard', { state: { loggedOut: true } });
  };

  return (
    <header className="bg-primary text-white shadow-md sticky top-0 z-20">
      <div className="container mx-auto flex justify-between items-center px-4 py-3">
        <Link to="/" className="text-2xl font-bold tracking-wide">GOUD SAAB</Link>
        <nav className="flex items-center gap-2 sm:gap-3">
          {seller ? (
            <>
              <Link
                to="/dashboard"
                className="flex items-center gap-2 rounded-full bg-white/15 hover:bg-white/25 pl-1 pr-3 py-1 transition"
                title="Go to your dashboard"
              >
                <span className="h-8 w-8 rounded-full bg-white text-primary-dark font-bold text-sm flex items-center justify-center">
                  {initials(seller.name)}
                </span>
                <span className="hidden sm:inline font-medium max-w-[10rem] truncate">{seller.name}</span>
                <LayoutDashboard className="sm:hidden h-4 w-4" />
              </Link>
              <button
                onClick={logout}
                className="flex items-center gap-1.5 rounded-full border border-white/40 hover:bg-white hover:text-primary-dark px-3 py-1.5 text-sm font-medium transition"
              >
                <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-1.5 rounded-full bg-white text-primary-dark hover:bg-green-50 px-4 py-1.5 text-sm font-semibold transition"
            >
              <LogIn className="h-4 w-4" /> Seller Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}

function App() {
  return (
    <div className="min-h-screen flex flex-col font-sans">
      <Header />

      <main className="flex-grow container mx-auto p-4 sm:p-6 lg:p-8">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<SellerLogin />} />
          <Route path="/dashboard" element={<SellerDashboard />} />
        </Routes>
      </main>

      <footer className="bg-gray-800 text-gray-300 text-center p-4 text-sm">
        &copy; {new Date().getFullYear()} GOUD SAAB. Connecting local sellers with customers.
      </footer>
    </div>
  );
}

export default App;
