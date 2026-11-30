
import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import logo from '../../logo.png';
import './Navbar.css';
import { useAuth } from '../../modules/auth/context/use-auth';
import AuthModal from '../AuthModal/AuthModal';

type ExploreTab = 'livros' | 'autores' | 'editoras';

function Navbar() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [authOpen, setAuthOpen] = useState(false);

  const { user, isAuthenticated, logout } = useAuth();

  const [search, setSearch] = useState(searchParams.get('q') ?? '');
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  useEffect(() => {
    setSearch(searchParams.get('q') ?? '');
  }, [searchParams]);

  function handleSearchSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const currentTab = searchParams.get('tab');

    const validTab: ExploreTab =
      currentTab === 'autores' || currentTab === 'editoras'
        ? currentTab
        : 'livros';

    const params = new URLSearchParams({ tab: validTab });
    const trimmed = search.trim();

    if (trimmed) {
      params.set('q', trimmed);
    }

    setMenuOpen(false);
    navigate(`/explorar?${params.toString()}`);
  }

  function handleSelectCategory(tab: ExploreTab) {
    const params = new URLSearchParams({ tab });
    const trimmed = search.trim();

    if (trimmed) {
      params.set('q', trimmed);
    }

    setMenuOpen(false);
    navigate(`/explorar?${params.toString()}`);
  }

  function handleLogout() {
    logout();
    setProfileMenuOpen(false);
    navigate('/');
  }

  return (
    <header className="navbar">
      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />

      <div className="navbar-left">
        <Link to="/" className="navbar-brand" aria-label="Página inicial">
          <img src={logo} alt="Logo" className="navbar-logo" />
        </Link>

        <form className="navbar-search" onSubmit={handleSearchSubmit}>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar título ou autor..."
            aria-label="Buscar livros"
          />
        </form>
      </div>

      <div className="navbar-actions">
        <div className="explore-wrapper">
          <button
            type="button"
            className="explore-btn"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span>Explorar</span>

            <svg
              className={`chevron-icon ${menuOpen ? 'open' : ''}`}
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>

          <button
            type="button"
            className="explore-btn"
            aria-expanded={menuOpen}
            onClick={() => navigate("/library")}
          >
            <span>Minha biblioteca</span>
          </button>

          {menuOpen && (
            <div className="explore-dropdown">
              <button
                type="button"
                className="dropdown-item"
                onClick={() => handleSelectCategory('livros')}
              >
                Livros
              </button>

              <button
                type="button"
                className="dropdown-item"
                onClick={() => handleSelectCategory('autores')}
              >
                Autores
              </button>

              <button
                type="button"
                className="dropdown-item"
                onClick={() => handleSelectCategory('editoras')}
              >
                Editoras
              </button>
            </div>
          )}
        </div>

        {isAuthenticated ? (
          <div className="profile-wrapper">
            <button
              type="button"
              className="avatar-btn"
              aria-label="Abrir menu do usuário"
              aria-expanded={profileMenuOpen}
              onClick={() => setProfileMenuOpen((prev) => !prev)}
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
              </svg>
            </button>

            {profileMenuOpen && (
              <div className="profile-dropdown">
                <div className="profile-info">
                  <strong>{user?.name}</strong>
                  <span>{user?.email}</span>
                </div>

                <div className="profile-divider" />

                <button
                  type="button"
                  className="profile-logout"
                  onClick={handleLogout}
                >
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" y1="12" x2="9" y2="12" />
                  </svg>

                  Sair
                </button>
              </div>
            )}
          </div>
        ) : (
          <button
            type="button"
            className="login-btn"
            onClick={() => setAuthOpen(true)}
          >
            Entrar
          </button>
        )}
      </div>
    </header>
  );
}

export default Navbar;
