import { Outlet } from "react-router-dom";
import { Footer } from "./Footer.jsx";
import { Navbar } from "./Navbar.jsx";

export const MainLayout = () => (
  <div className="min-h-screen bg-mist">
    <Navbar />
    <main>
      <Outlet />
    </main>
    <Footer />
  </div>
);
