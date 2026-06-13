import { LogOut, UserRound, Video } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth.js";
import { Button } from "../ui/Button.jsx";

const navClass = ({ isActive }) =>
  `rounded-md px-3 py-2 text-sm font-medium transition ${
    isActive ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-white hover:text-slate-950"
  }`;

export const Navbar = () => {
  const { isAuthenticated, logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-mist/90 backdrop-blur">
      <nav className="container-page flex h-16 items-center justify-between gap-4">
        <Link to="/" className="focus-ring flex items-center gap-2 rounded-md">
          <span className="grid h-9 w-9 place-items-center rounded-md bg-ocean text-white">
            <Video className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-bold text-ink">MeetWave</span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {isAuthenticated && (
            <>
              <NavLink to="/dashboard" className={navClass}>
                Dashboard
              </NavLink>
              <NavLink to="/create" className={navClass}>
                Create
              </NavLink>
              <NavLink to="/join" className={navClass}>
                Join
              </NavLink>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <>
              <Link
                to="/profile"
                className="focus-ring hidden items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-white sm:flex"
              >
                <UserRound className="h-4 w-4" aria-hidden="true" />
                {user?.name}
              </Link>
              <Button variant="ghost" size="sm" onClick={handleLogout} aria-label="Log out">
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </>
          ) : (
            <>
              <Button as={Link} to="/login" variant="ghost" size="sm">
                Login
              </Button>
              <Button as={Link} to="/signup" size="sm">
                Sign up
              </Button>
            </>
          )}
        </div>
      </nav>
    </header>
  );
};
