import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Stethoscope, User } from 'lucide-react';
import hospitalHeroImg from '../assets/images/smart-hospital-hero.jpg';

const HomePage = () => {
  const [loginMenuOpen, setLoginMenuOpen] = useState(false);
  const loginMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        loginMenuRef.current &&
        !loginMenuRef.current.contains(event.target as Node)
      ) {
        setLoginMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLoginMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <main className="min-h-screen bg-slate-50">
      <nav className="flex items-center justify-between px-8 py-5">
        <h1 className="text-2xl font-bold text-blue-700">
          Smart Hospital
        </h1>

        <div className="flex items-center gap-4">
          <div className="relative" ref={loginMenuRef}>
            <button
              type="button"
              onClick={() => setLoginMenuOpen((prev) => !prev)}
              aria-expanded={loginMenuOpen}
              aria-haspopup="menu"
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 font-medium text-gray-700 transition hover:bg-slate-100 hover:text-blue-700"
            >
              <span>Login</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${
                  loginMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {loginMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 z-20 mt-2 w-48 overflow-hidden rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg"
              >
                <Link
                  to="/login?type=patient"
                  role="menuitem"
                  onClick={() => setLoginMenuOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-blue-50 hover:text-blue-700"
                >
                  <User className="h-4 w-4 text-blue-600" />
                  <span>Patient Login</span>
                </Link>
                <Link
                  to="/login?type=staff"
                  role="menuitem"
                  onClick={() => setLoginMenuOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-blue-50 hover:text-blue-700"
                >
                  <Stethoscope className="h-4 w-4 text-blue-600" />
                  <span>Staff Login</span>
                </Link>
              </div>
            )}
          </div>

          <Link
            to="/register"
            className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
          >
            Register
          </Link>
        </div>
      </nav>

      <section className="mx-auto grid max-w-6xl items-center gap-12 px-8 py-16 lg:grid-cols-2 lg:py-24">
        <div>
          <h2 className="max-w-2xl text-5xl font-bold leading-tight text-gray-900">
            Your Health, Our Priority.
          </h2>

          <p className="mt-6 max-w-xl text-lg text-gray-600">
            Book appointments, connect with doctors, manage
            prescriptions and access your healthcare information
            in one place.
          </p>

          <Link
            to="/register"
            className="mt-8 inline-block rounded-lg bg-blue-600 px-7 py-3 font-medium text-white hover:bg-blue-700"
          >
            Get Started
          </Link>
        </div>

        <div className="overflow-hidden rounded-2xl shadow-lg">
          <img
            src={hospitalHeroImg}
            alt="Modern Smart Hospital exterior"
            className="h-full w-full object-cover"
          />
        </div>
      </section>
    </main>
  );
};

export default HomePage;
