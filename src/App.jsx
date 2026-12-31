import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Stats from "./components/Stats";
import Footer from "./components/Footer";

import Explore from "./pages/Explore";
import ItemDetails from "./pages/ItemDetails";
import ReportItem from "./pages/ReportItem";
import MyReports from "./pages/MyReports";
import EditReport from "./pages/EditReport";
import MyClaims from "./pages/MyClaims";
import ManageClaims from "./pages/ManageClaims";
import Register from "./pages/Register";
import Login from "./pages/Login";

import ProtectedRoute from "./routes/ProtectedRoute";

function HomePage() {
  return (
    <>
      <Hero />
      <Stats />
      <Explore />
    </>
  );
}

function NotFound() {
  return (
    <main className="flex min-h-[65vh] flex-col items-center justify-center px-6 text-center">
      <h1 className="text-5xl">Page not found</h1>
      <p className="mt-4 text-muted">
        The page you're looking for doesn't exist.
      </p>
      <Link to="/" className="btn btn-primary mt-6">
        Back to home
      </Link>
    </main>
  );
}

const protect = (page) => <ProtectedRoute>{page}</ProtectedRoute>;

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gradient-to-br from-[#09090f] via-[#17132b] to-[#09090f] text-ink">
        <Navbar />

        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/item/:id" element={<ItemDetails />} />
          <Route path="/report" element={protect(<ReportItem />)} />
          <Route path="/my-reports" element={protect(<MyReports />)} />
          <Route path="/edit/:id" element={protect(<EditReport />)} />
          <Route path="/my-claims" element={protect(<MyClaims />)} />
          <Route path="/manage-claims" element={protect(<ManageClaims />)} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<NotFound />} />
        </Routes>

        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;