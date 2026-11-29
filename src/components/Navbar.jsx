
import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { supabase } from '../supabase'
import {
  Menu, X, Home, Gamepad2, Radio, Users,
  Trophy, Snowflake, ChevronDown, Crosshair,
  CalendarDays, MessageCircle, Target, Crown,
  UserRound, LogOut, Layers, Wallet, Repeat,
  Sparkles, ShoppingBag
} from 'lucide-react'

const communityLinks = [
  { to: '/community', label: 'Communauté', icon: Users },
  { to: '/community/parties', label: 'Parties Valorant', icon: Gamepad2 },
  { to: '/community/soirees', label: 'Soirées', icon: CalendarDays },
  { to: '/community/defis', label: 'Défis', icon: Target },
  { to: '/community/discussions', label: 'Discussions', icon: MessageCircle }
]

const gameLinks = [
  { to: '/valorant', label: 'Valorant', icon: Crosshair },
  { to: '/arcade', label: 'Arcade', icon: Gamepad2 },
  { to: '/guess-my-rank', label: 'Guess My Rank', icon: Target },
  { to: '/collection', label: 'Collection VALORANT', icon: Layers },
  { to: '/flakes', label: 'Portefeuille Flocons', icon: Wallet },
  { to: '/card-trades', label: 'Échanges de cartes', icon: Repeat }
]

const christmasLinks = [
  { to: '/christmas', label: 'Événement de Noël', icon: Snowflake },
  { to: '/christmas-leaderboard', label: 'Classement Noël', icon: Trophy },
  { to: '/top-noel', label: 'Top Noël', icon: Crown }
]

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [dropdown, setDropdown] = useState('')
  const [user, setUser] = useState(null)
  const [username, setUsername] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)

  useEffect(() => {
    let mounted = true

    async function loadUser() {
      const { data: { user } } = await supabase.auth.getUser()

      if (!mounted) return

      setUser(user)

      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('username')
          .eq('id', user.id)
          .maybeSingle()

        if (!mounted) return

        setUsername(
          profile?.username ||
          user.user_metadata?.username ||
          user.email?.split('@')[0] ||
          'Mon profil'
        )
      } else {
        setUsername('')
      }
    }

    loadUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!mounted) return

        const currentUser = session?.user || null
        setUser(currentUser)

        if (currentUser) {
          setUsername(
            currentUser.user_metadata?.username ||
            currentUser.email?.split('@')[0] ||
            'Mon profil'
          )

          setTimeout(() => {
            if (mounted) loadUser()
          }, 0)
        } else {
          setUsername('')
        }
      }
    )

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  const closeMenu = () => {
    setMenuOpen(false)
    setDropdown('')
  }

  const toggleDropdown = (name) => {
    setDropdown(current => current === name ? '' : name)
  }

  async function handleLogout() {
    setLoggingOut(true)

    const { error } = await supabase.auth.signOut()

    if (error) {
      console.error('Erreur de déconnexion :', error.message)
      setLoggingOut(false)
      return
    }

    setUser(null)
    setUsername('')
    closeMenu()
    window.location.href = '/'
  }

  return (
    <>
      <style>{`
        .mw-navbar {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          z-index: 1000;
          background: rgba(9,20,38,.94);
          backdrop-filter: blur(18px);
          border-bottom: 1px solid rgba(214,173,89,.2);
          color: #F4EFE4;
        }

        .mw-nav-inner {
          max-width: 1450px;
          min-height: 76px;
          margin: auto;
          padding: 0 4%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
        }

        .mw-brand {
          display: flex;
          align-items: center;
          gap: 11px;
          text-decoration: none;
          color: #F4EFE4;
          flex-shrink: 0;
        }

        .mw-brand-icon {
          width: 42px;
          height: 42px;
          display: grid;
          place-items: center;
          border-radius: 13px;
          color: #D6AD59;
          background: linear-gradient(145deg,#A52D3A,#76212D);
          border: 1px solid rgba(214,173,89,.4);
        }

        .mw-brand-name {
          font-size: 19px;
          font-weight: 1000;
          letter-spacing: 1px;
        }

        .mw-brand-name span { color: #D6AD59; }

        .mw-nav-links {
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .mw-nav-link, .mw-dropdown-trigger {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 11px 12px;
          border: 0;
          border-radius: 9px;
          background: transparent;
          color: #C0B9AE;
          text-decoration: none;
          font: inherit;
          font-size: 12px;
          font-weight: 800;
          cursor: pointer;
          transition: .2s;
          white-space: nowrap;
        }

        .mw-nav-link:hover,
        .mw-dropdown-trigger:hover,
        .mw-nav-link.active {
          color: #D6AD59;
          background: rgba(214,173,89,.09);
        }

        .mw-nav-dropdown { position: relative; }

        .mw-dropdown-menu {
          position: absolute;
          top: calc(100% + 13px);
          left: 0;
          min-width: 225px;
          padding: 9px;
          border: 1px solid rgba(214,173,89,.25);
          border-radius: 13px;
          background: #101B32;
          box-shadow: 0 18px 40px rgba(0,0,0,.4);
        }

        .mw-dropdown-menu a {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 12px;
          border-radius: 8px;
          color: #C0B9AE;
          text-decoration: none;
          font-size: 12px;
          font-weight: 750;
        }

        .mw-dropdown-menu a:hover {
          color: #D6AD59;
          background: rgba(214,173,89,.09);
        }

        .mw-dropdown-menu svg { color: #D6AD59; }

        .mw-premium-link {
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 10px 13px;
          border: 1px solid rgba(214,173,89,.55);
          border-radius: 9px;
          color: #D6AD59;
          background: linear-gradient(135deg,rgba(214,173,89,.16),rgba(165,45,58,.12));
          text-decoration: none;
          font-size: 12px;
          font-weight: 950;
          white-space: nowrap;
          transition: .2s;
        }

        .mw-premium-link:hover,
        .mw-premium-link.active {
          color: #091426;
          background: #D6AD59;
          box-shadow: 0 0 18px rgba(214,173,89,.2);
        }

        /* BOUTIQUE */
        .mw-shop-link {
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 10px 13px;
          border: 1px solid rgba(180,130,230,.5);
          border-radius: 9px;
          color: #D6B5FF;
          background: linear-gradient(135deg,rgba(145,90,200,.17),rgba(90,55,130,.12));
          text-decoration: none;
          font-size: 12px;
          font-weight: 950;
          white-space: nowrap;
          transition: .2s;
        }

        .mw-shop-link:hover,
        .mw-shop-link.active {
          color: #170E22;
          background: #C99AFF;
          box-shadow: 0 0 18px rgba(180,130,230,.25);
        }

        .mw-nav-actions {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .mw-login {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          max-width: 190px;
          padding: 11px 15px;
          border: 1px solid rgba(214,173,89,.4);
          border-radius: 9px;
          background: linear-gradient(135deg,#A52D3A,#76212D);
          color: #F4EFE4;
          text-decoration: none;
          font-size: 12px;
          font-weight: 900;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .mw-logout {
          width: 38px;
          height: 38px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(214,173,89,.25);
          border-radius: 9px;
          color: #D6AD59;
          background: rgba(214,173,89,.07);
          cursor: pointer;
        }

        .mw-logout:disabled {
          opacity: .5;
          cursor: wait;
        }

        .mw-mobile-toggle {
          display: none;
          width: 42px;
          height: 42px;
          place-items: center;
          border: 1px solid rgba(214,173,89,.3);
          border-radius: 10px;
          background: #172641;
          color: #D6AD59;
          cursor: pointer;
        }

        @media(max-width:1050px) {
          .mw-nav-inner { min-height: 70px; }
          .mw-mobile-toggle { display: grid; }
          .mw-nav-actions { margin-left: auto; }

          .mw-nav-links {
            display: none;
            position: absolute;
            top: 100%;
            left: 0;
            width: 100%;
            max-height: calc(100vh - 75px);
            overflow-y: auto;
            padding: 15px 5% 25px;
            flex-direction: column;
            align-items: stretch;
            gap: 5px;
            background: #091426;
            border-bottom: 1px solid rgba(214,173,89,.2);
          }

          .mw-nav-links.open { display: flex; }

          .mw-nav-link,
          .mw-dropdown-trigger {
            width: 100%;
            justify-content: space-between;
            padding: 14px;
          }

          .mw-nav-dropdown { width: 100%; }

          .mw-premium-link,
          .mw-shop-link {
            width: 100%;
            justify-content: center;
            padding: 14px;
          }

          .mw-dropdown-menu {
            position: static;
            margin: 4px 0 8px;
            box-shadow: none;
            background: #101B32;
          }
        }

        @media(max-width:480px) {
          .mw-brand-name { font-size: 16px; }
          .mw-brand-icon { width: 37px; height: 37px; }
          .mw-login { padding: 10px 12px; font-size: 11px; }
          .mw-nav-inner { padding: 0 4%; gap: 10px; }
        }
      `}</style>

      <header className="mw-navbar">
        <div className="mw-nav-inner">
          <Link to="/" className="mw-brand" onClick={closeMenu}>
            <span className="mw-brand-icon">
              <Snowflake size={23} />
            </span>
            <span className="mw-brand-name">
              MIMI <span>WORLD</span>
            </span>
          </Link>

          <nav className={`mw-nav-links ${menuOpen ? 'open' : ''}`}>
            <NavLink
              to="/"
              end
              className={({ isActive }) => `mw-nav-link ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
            >
              <Home size={16} /> Accueil
            </NavLink>

            <div className="mw-nav-dropdown">
              <button
                className="mw-dropdown-trigger"
                onClick={() => toggleDropdown('games')}
                aria-expanded={dropdown === 'games'}
              >
                <Gamepad2 size={16} /> Jeux <ChevronDown size={14} />
              </button>

              {dropdown === 'games' && (
                <div className="mw-dropdown-menu">
                  {gameLinks.map(item => {
                    const Icon = item.icon
                    return (
                      <Link key={item.to} to={item.to} onClick={closeMenu}>
                        <Icon size={16} /> {item.label}
                      </Link>
                    )
                  })}
                </div>
              )}
            </div>

            <div className="mw-nav-dropdown">
              <button
                className="mw-dropdown-trigger"
                onClick={() => toggleDropdown('community')}
                aria-expanded={dropdown === 'community'}
              >
                <Users size={16} /> Communauté <ChevronDown size={14} />
              </button>

              {dropdown === 'community' && (
                <div className="mw-dropdown-menu">
                  {communityLinks.map(item => {
                    const Icon = item.icon
                    return (
                      <Link key={item.to} to={item.to} onClick={closeMenu}>
                        <Icon size={16} /> {item.label}
                      </Link>
                    )
                  })}
                </div>
              )}
            </div>

            <NavLink
              to="/members"
              className={({ isActive }) => `mw-nav-link ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
            >
              <Users size={16} /> Membres
            </NavLink>

            <NavLink
              to="/leaderboard"
              className={({ isActive }) => `mw-nav-link ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
            >
              <Trophy size={16} /> Classement
            </NavLink>

            <NavLink
              to="/live"
              className={({ isActive }) => `mw-nav-link ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
            >
              <Radio size={16} /> Lives
            </NavLink>

            <NavLink
              to="/premium"
              className={({ isActive }) => `mw-premium-link ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
            >
              <Crown size={16} />
              Premium
              <Sparkles size={13} />
            </NavLink>

            <NavLink
              to="/premium-shop"
              className={({ isActive }) => `mw-shop-link ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
            >
              <ShoppingBag size={16} />
              Boutique
              <Sparkles size={13} />
            </NavLink>

            <div className="mw-nav-dropdown">
              <button
                className="mw-dropdown-trigger"
                onClick={() => toggleDropdown('christmas')}
                aria-expanded={dropdown === 'christmas'}
              >
                <Snowflake size={16} /> Noël <ChevronDown size={14} />
              </button>

              {dropdown === 'christmas' && (
                <div className="mw-dropdown-menu">
                  {christmasLinks.map(item => {
                    const Icon = item.icon
                    return (
                      <Link key={item.to} to={item.to} onClick={closeMenu}>
                        <Icon size={16} /> {item.label}
                      </Link>
                    )
                  })}
                </div>
              )}
            </div>
          </nav>

          <div className="mw-nav-actions">
            {user ? (
              <>
                <Link to="/profile" className="mw-login" onClick={closeMenu}>
                  <UserRound size={15} />
                  {username || 'Mon profil'}
                </Link>

                <button
                  className="mw-logout"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  title="Se déconnecter"
                  aria-label="Se déconnecter"
                >
                  <LogOut size={17} />
                </button>
              </>
            ) : (
              <Link to="/login" className="mw-login" onClick={closeMenu}>
                Mon compte
              </Link>
            )}

            <button
              className="mw-mobile-toggle"
              onClick={() => setMenuOpen(value => !value)}
              aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>
      </header>
    </>
  )
}
