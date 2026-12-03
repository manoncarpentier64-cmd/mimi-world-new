
import { Routes, Route, Link } from 'react-router-dom'

// Composants
import Navbar from './components/Navbar'
import PurpleSnow from './components/PurpleSnow'
import SageFloating from './components/SageFloating'
import Footer from './components/Footer'

// Pages principales
import Home from './pages/Home'
import Valorant from './pages/Valorant'
import Arcade from './pages/Arcade'
import Live from './pages/Live'
import Collection from './pages/Collection'
import Flakes from './pages/Flakes'
import CardTrades from './pages/CardTrades'

// Communauté
import Community from './pages/Community'
import CommunityParties from './pages/CommunityParties'
import CommunitySoirees from './pages/CommunitySoirees'
import CommunityDefis from './pages/CommunityDefis'
import CommunityDiscussions from './pages/CommunityDiscussions'

// Membres et classements
import Members from './pages/Members'
import Leaderboard from './pages/Leaderboard'
import GuessMyRank from './pages/GuessMyRank'

// Premium
import Premium from './pages/Premium'
import PremiumShop from './pages/PremiumShop'
import PremiumRewards from './pages/PremiumRewards'

// Compte et administration
import Notifications from './pages/Notifications'
import Profile from './pages/Profile'
import Admin from './pages/Admin'
import Settings from './pages/Settings'
import Auth from './Auth'

// Page 404
function NotFound() {
  return (
    <main className="not-found-page">
      <div className="not-found-card">
        <span className="not-found-decoration">
          ✦ MIMI WORLD ✦
        </span>

        <h1>404</h1>
        <h2>Page introuvable</h2>

        <p>
          Cette page n'existe pas ou a été déplacée.
        </p>

        <Link to="/">
          Retour à l'accueil
        </Link>
      </div>

      <style>{`
        .not-found-page {
          min-height: 75vh;
          display: grid;
          place-items: center;
          padding: 30px 20px;
          color: #F7F0FF;
          background:
            radial-gradient(
              ellipse at 50% 0%,
              rgba(160, 32, 240, .18),
              transparent 60%
            ),
            #08060D;
        }

        .not-found-card {
          width: min(100%, 520px);
          padding: 50px 30px;
          border: 1px solid rgba(168, 85, 247, .3);
          border-radius: 22px;
          background: linear-gradient(
            145deg,
            #191022,
            #0D0914
          );
          text-align: center;
          box-shadow: 0 15px 50px rgba(0, 0, 0, .35);
        }

        .not-found-decoration {
          color: #C084FC;
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 3px;
        }

        .not-found-card h1 {
          margin: 20px 0 0;
          color: #C084FC;
          font-size: 85px;
          font-weight: 950;
        }

        .not-found-card h2 {
          margin: 0 0 12px;
          color: #F7F0FF;
        }

        .not-found-card p {
          margin-bottom: 25px;
          color: #B8AFC5;
        }

        .not-found-card a {
          display: inline-block;
          padding: 13px 22px;
          border-radius: 10px;
          color: white;
          background: linear-gradient(135deg, #9333EA, #6D28D9);
          text-decoration: none;
          font-weight: 850;
          transition: .2s ease;
        }

        .not-found-card a:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(147, 51, 234, .35);
        }
      `}</style>
    </main>
  )
}

// Application
export default function App() {
  return (
    <>
      <Navbar />

      {/* Flocons violets sur tout le site */}
      <PurpleSnow />

      <Routes>
        {/* Accueil */}
        <Route path="/" element={<Home />} />

        {/* Jeux */}
        <Route path="/valorant" element={<Valorant />} />
        <Route path="/arcade" element={<Arcade />} />
        <Route path="/guess-my-rank" element={<GuessMyRank />} />

        {/* Collection et monnaie */}
        <Route path="/collection" element={<Collection />} />
        <Route path="/flakes" element={<Flakes />} />
        <Route path="/card-trades" element={<CardTrades />} />

        {/* Communauté */}
        <Route path="/community" element={<Community />} />
        <Route path="/community/parties" element={<CommunityParties />} />
        <Route path="/community/soirees" element={<CommunitySoirees />} />
        <Route path="/community/defis" element={<CommunityDefis />} />
        <Route path="/community/discussions" element={<CommunityDiscussions />} />

        {/* Membres et classements */}
        <Route path="/members" element={<Members />} />
        <Route path="/leaderboard" element={<Leaderboard />} />

        {/* Lives */}
        <Route path="/live" element={<Live />} />

        {/* Mimi Premium */}
        <Route path="/premium" element={<Premium />} />
        <Route path="/premium-shop" element={<PremiumShop />} />
        <Route path="/premium-rewards" element={<PremiumRewards />} />

        {/* Compte */}
        <Route path="/login" element={<Auth />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/settings" element={<Settings />} />

        {/* Administration */}
        <Route path="/admin" element={<Admin />} />

        {/* Page introuvable */}
        <Route path="*" element={<NotFound />} />
      </Routes>

      <Footer />
      <SageFloating />
    </>
  )
}
