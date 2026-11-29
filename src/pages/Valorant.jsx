
import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../supabase'
import {
  Trophy,
  Crosshair,
  Map as MapIcon,
  Gem,
  Target,
  Snowflake,
  Sparkles,
  Heart,
  ArrowUpRight,
  ChevronLeft,
  Shield,
  Swords,
  Gamepad2,
  Monitor,
  Search,
  Bookmark,
  Compass,
} from 'lucide-react'
import './Valorant.css'

const API = 'https://valorant-api.com/v1'

const tabs = [
  { id: 'competitive', label: 'Compétitif', icon: Trophy },
  { id: 'agents', label: 'Agents', icon: Crosshair },
  { id: 'maps', label: 'Maps', icon: MapIcon },
  { id: 'ranks', label: 'Ranks', icon: Gem },
  { id: 'lineups', label: 'Lineups', icon: Target },
]

const roles = ['Tous', 'Duelliste', 'Contrôleur', 'Initiateur', 'Sentinelle']

const emptyForm = {
  title: '',
  platform: 'PC',
  mapUuid: '',
  agentUuid: '',
  phase: 'Attaque',
  description: '',
  imageUrl: '',
  videoUrl: '',
}

function safeUrl(value) {
  if (!value) return ''

  try {
    const url = new URL(value)
    return ['http:', 'https:'].includes(url.protocol) ? value : ''
  } catch {
    return ''
  }
}

export default function Valorant() {
  const location = useLocation()
  const navigate = useNavigate()

  const [activeTab, setActiveTab] = useState('competitive')
  const [agents, setAgents] = useState([])
  const [maps, setMaps] = useState([])
  const [ranks, setRanks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [selectedRole, setSelectedRole] = useState('Tous')
  const [selectedAgent, setSelectedAgent] = useState(null)
  const [selectedMap, setSelectedMap] = useState(null)
  const [mapFilter, setMapFilter] = useState('all')

  const [lineups, setLineups] = useState([])
  const [lineupsLoading, setLineupsLoading] = useState(false)
  const [lineupsError, setLineupsError] = useState('')

  const [lineupForm, setLineupForm] = useState(emptyForm)
  const [showLineupForm, setShowLineupForm] = useState(false)
  const [lineupSearch, setLineupSearch] = useState('')
  const [lineupPlatform, setLineupPlatform] = useState('Tous')
  const [lineupMap, setLineupMap] = useState('Toutes')
  const [lineupAgent, setLineupAgent] = useState('Tous')
  const [lineupPhase, setLineupPhase] = useState('Toutes')
  const [selectedLineup, setSelectedLineup] = useState(null)
  const [publishing, setPublishing] = useState(false)

  const [favoriteIds, setFavoriteIds] = useState([])
  const [favoriteLoading, setFavoriteLoading] = useState('')

  // Chargement des données Valorant
  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true)
        setError('')

        const [agentsResponse, mapsResponse, ranksResponse] =
          await Promise.all([
            fetch(`${API}/agents?isPlayableCharacter=true&language=fr-FR`),
            fetch(`${API}/maps?language=fr-FR`),
            fetch(`${API}/competitivetiers?language=fr-FR`),
          ])

        if (!agentsResponse.ok || !mapsResponse.ok || !ranksResponse.ok) {
          throw new Error('Impossible de récupérer les données de Valorant.')
        }

        const agentsData = await agentsResponse.json()
        const mapsData = await mapsResponse.json()
        const ranksData = await ranksResponse.json()

        setAgents(agentsData.data || [])
        setMaps(mapsData.data || [])

        const latestRankSet = (ranksData.data || []).at(-1)

        setRanks(
          latestRankSet?.tiers?.filter(
            (tier) => tier.tier >= 3 && tier.largeIcon
          ) || []
        )
      } catch {
        setError(
          'Les données Valorant ne sont pas disponibles pour le moment. Vérifie ta connexion puis actualise la page.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  // Chargement des lineups depuis Supabase
  useEffect(() => {
    if (!agents.length || !maps.length) return

    async function loadLineups() {
      setLineupsLoading(true)
      setLineupsError('')

      const { data, error } = await supabase
        .from('lineups')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Erreur Supabase :', error)
        setLineupsError(
          'Impossible de charger les lineups. Vérifie la connexion à Supabase.'
        )
        setLineupsLoading(false)
        return
      }

      const formattedLineups = (data || []).map((lineup) => {
        const map = maps.find(
          (item) => item.displayName === lineup.map_name
        )

        const agent = agents.find(
          (item) => item.displayName === lineup.agent_name
        )

        return {
          id: lineup.id,
          title: lineup.title,
          platform: lineup.platform,
          mapName: lineup.map_name,
          mapImage: map?.splash || map?.listViewIcon || '',
          agentName: lineup.agent_name,
          agentImage: agent?.displayIcon || '',
          phase: lineup.phase,
          description: lineup.description || '',
          imageUrl: lineup.image_url || '',
          videoUrl: lineup.video_url || '',
          createdAt: lineup.created_at
            ? new Date(lineup.created_at).toLocaleDateString('fr-FR')
            : '',
        }
      })

      setLineups(formattedLineups)
      setLineupsLoading(false)
    }

    loadLineups()
  }, [agents, maps])

  // Ouvrir automatiquement une lineup envoyée depuis le profil
  useEffect(() => {
    const lineupId = location.state?.openLineupId

    if (!lineupId || lineups.length === 0) return

    const foundLineup = lineups.find(
      (lineup) => String(lineup.id) === String(lineupId)
    )

    if (foundLineup) {
      setActiveTab('lineups')
      setSelectedLineup(foundLineup)
      setLineupSearch('')
      setLineupPlatform('Tous')
      setLineupMap('Toutes')
      setLineupAgent('Tous')
      setLineupPhase('Toutes')
      setShowLineupForm(false)

      navigate('/valorant', {
        replace: true,
        state: null,
      })
    }
  }, [location.state, lineups, navigate])

  // Chargement des favoris
  useEffect(() => {
    let mounted = true

    async function loadFavorites() {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        if (mounted) setFavoriteIds([])
        return
      }

      const { data, error } = await supabase
        .from('favorites')
        .select('lineup_id')
        .eq('user_id', user.id)

      if (!error && mounted) {
        setFavoriteIds((data || []).map((item) => item.lineup_id))
      }
    }

    loadFavorites()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      loadFavorites()
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  // Ajouter ou retirer une lineup des favoris
  async function toggleFavorite(event, lineupId) {
    event.stopPropagation()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      alert('Connecte-toi pour ajouter des favoris !')
      window.location.href = '/login'
      return
    }

    setFavoriteLoading(lineupId)

    const isFavorite = favoriteIds.includes(lineupId)

    if (isFavorite) {
      const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('user_id', user.id)
        .eq('lineup_id', lineupId)

      if (!error) {
        setFavoriteIds((current) =>
          current.filter((id) => id !== lineupId)
        )
      } else {
        alert('Impossible de retirer ce favori.')
      }
    } else {
      const { error } = await supabase
        .from('favorites')
        .insert({
          user_id: user.id,
          lineup_id: lineupId,
        })

      if (!error) {
        setFavoriteIds((current) => [...current, lineupId])
      } else {
        alert('Impossible d’ajouter ce favori.')
      }
    }

    setFavoriteLoading('')
  }

  function changeTab(tab) {
    setActiveTab(tab)
    setSelectedAgent(null)
    setSelectedMap(null)
    setSelectedLineup(null)
    setSearch('')
    setLineupSearch('')
  }

  const filteredAgents = agents.filter((agent) => {
    const matchesSearch =
      agent.displayName?.toLowerCase().includes(search.toLowerCase()) ||
      agent.description?.toLowerCase().includes(search.toLowerCase())

    const roleName = agent.role?.displayName || ''
    const matchesRole =
      selectedRole === 'Tous' || roleName === selectedRole

    return matchesSearch && matchesRole
  })

  const filteredMaps = maps.filter((map) => {
    return map.displayName
      ?.toLowerCase()
      .includes(search.toLowerCase())
  })

  const filteredRanks = ranks.filter((rank) =>
    rank.tierName?.toLowerCase().includes(search.toLowerCase())
  )

  const filteredLineups = lineups.filter((lineup) => {
    const matchesSearch =
      lineup.title?.toLowerCase().includes(lineupSearch.toLowerCase()) ||
      lineup.description?.toLowerCase().includes(lineupSearch.toLowerCase()) ||
      lineup.agentName?.toLowerCase().includes(lineupSearch.toLowerCase()) ||
      lineup.mapName?.toLowerCase().includes(lineupSearch.toLowerCase())

    const matchesPlatform =
      lineupPlatform === 'Tous' ||
      lineup.platform === lineupPlatform ||
      lineup.platform === 'Les deux'

    const matchesMap =
      lineupMap === 'Toutes' || lineup.mapName === lineupMap

    const matchesAgent =
      lineupAgent === 'Tous' || lineup.agentName === lineupAgent

    const matchesPhase =
      lineupPhase === 'Toutes' || lineup.phase === lineupPhase

    return (
      matchesSearch &&
      matchesPlatform &&
      matchesMap &&
      matchesAgent &&
      matchesPhase
    )
  })

  function updateLineupForm(field, value) {
    setLineupForm((current) => ({
      ...current,
      [field]: value,
    }))
  }

  // Publication d'une lineup dans Supabase
  async function addLineup(event) {
    event.preventDefault()

    if (
      !lineupForm.title.trim() ||
      !lineupForm.mapUuid ||
      !lineupForm.agentUuid ||
      !lineupForm.description.trim()
    ) {
      return
    }

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      alert('Connecte-toi pour publier une lineup !')
      window.location.href = '/login'
      return
    }

    const selectedMapData = maps.find(
      (map) => map.uuid === lineupForm.mapUuid
    )

    const selectedAgentData = agents.find(
      (agent) => agent.uuid === lineupForm.agentUuid
    )

    if (!selectedMapData || !selectedAgentData) {
      alert('Choisis une map et un agent valides.')
      return
    }

    setPublishing(true)

    const newLineupData = {
      user_id: user.id,
      title: lineupForm.title.trim(),
      platform: lineupForm.platform,
      map_name: selectedMapData.displayName,
      agent_name: selectedAgentData.displayName,
      phase: lineupForm.phase,
      description: lineupForm.description.trim(),
      image_url: safeUrl(lineupForm.imageUrl) || null,
      video_url: safeUrl(lineupForm.videoUrl) || null,
    }

    const { data, error } = await supabase
      .from('lineups')
      .insert([newLineupData])
      .select()
      .single()

    setPublishing(false)

    if (error) {
      console.error('Erreur publication :', error)
      alert(
        "La publication a échoué. Vérifie les paramètres de ta table Supabase."
      )
      return
    }

    const publishedLineup = {
      id: data.id,
      title: data.title,
      platform: data.platform,
      mapName: data.map_name,
      mapImage:
        selectedMapData.splash || selectedMapData.listViewIcon || '',
      agentName: data.agent_name,
      agentImage: selectedAgentData.displayIcon || '',
      phase: data.phase,
      description: data.description || '',
      imageUrl: data.image_url || '',
      videoUrl: data.video_url || '',
      createdAt: data.created_at
        ? new Date(data.created_at).toLocaleDateString('fr-FR')
        : new Date().toLocaleDateString('fr-FR'),
    }

    setLineups((current) => [publishedLineup, ...current])
    setLineupForm(emptyForm)
    setShowLineupForm(false)
    setSelectedLineup(null)
  }

  return (
    <main className="valorant-page">

      {/* HERO */}
      <section className="valorant-hero">
        <div className="valorant-hero-content">
          <span className="eyebrow">
            <Snowflake size={15} /> MIMI WORLD • WINTER GAMING HUB
          </span>

          <h1>
            VALORANT<span>.</span>
          </h1>

          <p>
            Ton espace dédié à Valorant : agents, maps, rangs et
            stratégies partagées avec la communauté Mimi World.
          </p>
        </div>
      </section>

      <section className="valorant-content">

        {/* NAVIGATION */}
        <nav className="valorant-tabs">
          {tabs.map((tab) => {
            const Icon = tab.icon

            return (
              <button
                key={tab.id}
                className={`valorant-tab ${
                  activeTab === tab.id ? 'active' : ''
                }`}
                onClick={() => changeTab(tab.id)}
              >
                <Icon size={17} strokeWidth={1.8} />
                {tab.label}
              </button>
            )
          })}
        </nav>

        {/* CHARGEMENT */}
        {loading && (
          <div className="api-message">
            <span className="loading-spinner" />
            Chargement des données Valorant...
          </div>
        )}

        {error && (
          <div className="api-message error-message">
            {error}
          </div>
        )}

        {/* COMPÉTITIF */}
        {!loading && !error && activeTab === 'competitive' && (
          <div className="competitive-page">

            <div className="competitive-intro">
              <div>
                <span className="eyebrow">
                  MODE DE JEU
                </span>

                <h2>Compétitif</h2>

                <p>
                  Prépare tes ranked avec les maps, les agents et les
                  rangs disponibles dans Valorant.
                </p>
              </div>

              <div className="competitive-symbol">
                <Trophy size={55} strokeWidth={1.2} />
              </div>
            </div>

            <div className="competitive-grid">

              <article className="competitive-box">
                <span className="competitive-box-icon">
                  <MapIcon size={24} />
                </span>

                <h3>Les maps</h3>

                <p>
                  Découvre les différentes cartes et prépare tes stratégies.
                </p>

                <button
                  className="small-action"
                  onClick={() => changeTab('maps')}
                >
                  Voir les maps <ArrowUpRight size={14} />
                </button>
              </article>

              <article className="competitive-box">
                <span className="competitive-box-icon">
                  <Crosshair size={24} />
                </span>

                <h3>Les agents</h3>

                <p>
                  Consulte les rôles, les compétences et les fiches des agents.
                </p>

                <button
                  className="small-action"
                  onClick={() => changeTab('agents')}
                >
                  Voir les agents <ArrowUpRight size={14} />
                </button>
              </article>

              <article className="competitive-box">
                <span className="competitive-box-icon">
                  <Gem size={24} />
                </span>

                <h3>Les rangs</h3>

                <p>
                  Retrouve les différents paliers du classement compétitif.
                </p>

                <button
                  className="small-action"
                  onClick={() => changeTab('ranks')}
                >
                  Voir les ranks <ArrowUpRight size={14} />
                </button>
              </article>

              <article className="competitive-box">
                <span className="competitive-box-icon">
                  <Target size={24} />
                </span>

                <h3>Les lineups</h3>

                <p>
                  Retrouve et partage des lineups PC et Console avec la
                  communauté.
                </p>

                <button
                  className="small-action"
                  onClick={() => changeTab('lineups')}
                >
                  Voir les lineups <ArrowUpRight size={14} />
                </button>
              </article>

            </div>
          </div>
        )}

        {/* AGENTS */}
        {!loading && !error && activeTab === 'agents' && (
          <div className="agents-page">

            {selectedAgent ? (
              <div className="agent-detail">

                <button
                  className="small-action"
                  onClick={() => setSelectedAgent(null)}
                >
                  <ChevronLeft size={15} /> Retour aux agents
                </button>

                <div className="agent-detail-header">

                  <div className="agent-detail-intro">
                    <span className="eyebrow">FICHE AGENT</span>

                    <h2>{selectedAgent.displayName}</h2>

                    <p>
                      {selectedAgent.role?.displayName || 'Agent Valorant'}
                    </p>

                    <p>{selectedAgent.description}</p>
                  </div>

                  <img
                    className="agent-detail-portrait"
                    src={
                      selectedAgent.fullPortrait ||
                      selectedAgent.displayIcon
                    }
                    alt={selectedAgent.displayName}
                  />

                </div>

                <div className="agent-abilities-section">
                  <span className="eyebrow">COMPÉTENCES</span>
                  <h3>Ses capacités</h3>

                  <div className="agent-abilities-grid">
                    {selectedAgent.abilities
                      ?.filter((ability) => ability.displayName)
                      .map((ability, index) => (
                        <article
                          className="agent-ability-card"
                          key={`${ability.slot}-${index}`}
                        >
                          <div className="ability-icon">
                            {ability.displayIcon ? (
                              <img
                                src={ability.displayIcon}
                                alt={ability.displayName}
                              />
                            ) : (
                              <Sparkles size={22} />
                            )}
                          </div>

                          <span className="ability-slot">
                            {ability.slot}
                          </span>

                          <h4>{ability.displayName}</h4>
                          <p>{ability.description}</p>
                        </article>
                      ))}
                  </div>
                </div>

              </div>
            ) : (
              <>
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">ROSTER</span>
                    <h2>Les agents</h2>
                    <p>
                      Découvre tous les agents et leurs compétences.
                    </p>
                  </div>

                  <span className="results-count">
                    {filteredAgents.length} agents
                  </span>
                </div>

                <div className="valorant-search-wrapper">
                  <Search size={17} />
                  <input
                    className="valorant-search"
                    type="search"
                    placeholder="Rechercher un agent..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                  />
                </div>

                <div className="agent-role-filters">
                  {roles.map((role) => (
                    <button
                      key={role}
                      className={`filter-chip ${
                        selectedRole === role ? 'active' : ''
                      }`}
                      onClick={() => setSelectedRole(role)}
                    >
                      {role}
                    </button>
                  ))}
                </div>

                <div className="valorant-grid">
                  {filteredAgents.map((agent) => (
                    <article
                      className="valorant-card agent-card agent-clickable"
                      key={agent.uuid}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedAgent(agent)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault()
                          setSelectedAgent(agent)
                        }
                      }}
                    >
                      <img
                        src={agent.fullPortrait || agent.displayIcon}
                        alt={agent.displayName}
                        loading="lazy"
                      />

                      <div className="valorant-card-info">
                        <span>
                          {agent.role?.displayName || 'Agent'}
                        </span>

                        <h3>{agent.displayName}</h3>

                        <button
                          type="button"
                          className="small-action"
                          onClick={(event) => {
                            event.stopPropagation()
                            setSelectedAgent(agent)
                          }}
                        >
                          Voir la fiche <ArrowUpRight size={14} />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>

                {filteredAgents.length === 0 && (
                  <p className="empty-state">
                    Aucun agent trouvé.
                  </p>
                )}
              </>
            )}

          </div>
        )}

        {/* MAPS */}
        {!loading && !error && activeTab === 'maps' && (
          <div className="maps-page">

            {selectedMap ? (
              <div className="map-detail">

                <button
                  className="small-action"
                  onClick={() => setSelectedMap(null)}
                >
                  <ChevronLeft size={15} /> Retour aux maps
                </button>

                <img
                  className="map-detail-image"
                  src={selectedMap.splash || selectedMap.listViewIcon}
                  alt={selectedMap.displayName}
                />

                <div className="map-detail-info">
                  <span className="eyebrow">FICHE MAP</span>

                  <h2>{selectedMap.displayName}</h2>

                  <p>
                    {selectedMap.coordinates
                      ? `Coordonnées : ${selectedMap.coordinates}`
                      : 'Carte Valorant'}
                  </p>

                  <p>
                    Prépare tes stratégies et retrouve les lineups de cette
                    carte dans la bibliothèque.
                  </p>

                  <button
                    className="small-action"
                    onClick={() => {
                      setLineupMap(selectedMap.displayName)
                      setActiveTab('lineups')
                      setSelectedMap(null)
                      setSelectedLineup(null)
                    }}
                  >
                    Voir les lineups de cette map <ArrowUpRight size={14} />
                  </button>
                </div>

              </div>
            ) : (
              <>
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">BATTLEFIELD</span>
                    <h2>Les maps</h2>
                    <p>
                      Explore les cartes de Valorant.
                    </p>
                  </div>

                  <span className="results-count">
                    {filteredMaps.length} maps
                  </span>
                </div>

                <div className="map-filter-tabs">
                  <button
                    className={`filter-chip ${
                      mapFilter === 'all' ? 'active' : ''
                    }`}
                    onClick={() => setMapFilter('all')}
                  >
                    Toutes les maps
                  </button>

                  <button
                    className={`filter-chip ${
                      mapFilter === 'ranked' ? 'active' : ''
                    }`}
                    onClick={() => setMapFilter('ranked')}
                  >
                    Rotation ranked
                  </button>
                </div>

                {mapFilter === 'ranked' && (
                  <div className="ranked-info">
                    <strong>Rotation compétitive</strong>

                    <p>
                      La rotation des maps ranked change au fil des actes.
                      L'API utilisée ici fournit les cartes, mais ne confirme
                      pas à elle seule la rotation compétitive actuelle.
                    </p>
                  </div>
                )}

                <div className="valorant-search-wrapper">
                  <Search size={17} />
                  <input
                    className="valorant-search"
                    type="search"
                    placeholder="Rechercher une map..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                  />
                </div>

                <div className="valorant-grid map-grid">
                  {filteredMaps.map((map) => (
                    <article
                      className="valorant-card map-card map-clickable"
                      key={map.uuid}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedMap(map)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault()
                          setSelectedMap(map)
                        }
                      }}
                    >
                      <img
                        src={map.splash || map.listViewIcon}
                        alt={map.displayName}
                        loading="lazy"
                      />

                      <div className="valorant-card-info">
                        <h3>{map.displayName}</h3>

                        <span>
                          {map.coordinates || 'Carte Valorant'}
                        </span>

                        <button
                          type="button"
                          className="small-action"
                          onClick={(event) => {
                            event.stopPropagation()
                            setSelectedMap(map)
                          }}
                        >
                          Voir la map <ArrowUpRight size={14} />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}

          </div>
        )}

        {/* RANKS */}
        {!loading && !error && activeTab === 'ranks' && (
          <div className="ranks-page">

            <div className="section-heading">
              <div>
                <span className="eyebrow">COMPETITIVE</span>
                <h2>Les ranks</h2>
                <p>
                  Retrouve les paliers du classement Valorant.
                </p>
              </div>

              <span className="results-count">
                {filteredRanks.length} rangs
              </span>
            </div>

            <div className="valorant-search-wrapper">
              <Search size={17} />
              <input
                className="valorant-search"
                type="search"
                placeholder="Rechercher un rang..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <div className="valorant-grid rank-grid">
              {filteredRanks.map((rank) => (
                <article
                  className="valorant-card rank-card"
                  key={rank.tier}
                >
                  <img
                    src={rank.largeIcon}
                    alt={rank.tierName}
                    loading="lazy"
                  />

                  <div className="valorant-card-info">
                    <h3>{rank.tierName}</h3>
                    <span>Palier compétitif</span>
                  </div>
                </article>
              ))}
            </div>

            {filteredRanks.length === 0 && (
              <p className="empty-state">
                Aucun rang trouvé.
              </p>
            )}

          </div>
        )}

        {/* LINEUPS */}
        {!loading && !error && activeTab === 'lineups' && (
          <div className="lineups-page">

            {selectedLineup ? (
              <div className="lineup-detail">

                <div className="lineup-detail-header">
                  <button
                    className="small-action"
                    onClick={() => setSelectedLineup(null)}
                  >
                    <ChevronLeft size={15} /> Retour aux lineups
                  </button>

                  <span className="eyebrow">
                    MIMI WORLD • LINEUP
                  </span>

                  <h2>{selectedLineup.title}</h2>

                  <div className="lineup-tags">
                    <span>{selectedLineup.platform}</span>
                    <span>{selectedLineup.phase}</span>
                    <span>{selectedLineup.mapName}</span>
                  </div>

                  <button
                    className={`favorite-button ${
                      favoriteIds.includes(selectedLineup.id) ? 'active' : ''
                    }`}
                    onClick={(event) =>
                      toggleFavorite(event, selectedLineup.id)
                    }
                    disabled={favoriteLoading === selectedLineup.id}
                  >
                    <Heart
                      size={15}
                      fill={
                        favoriteIds.includes(selectedLineup.id)
                          ? 'currentColor'
                          : 'none'
                      }
                    />

                    {favoriteIds.includes(selectedLineup.id)
                      ? 'Retirer des favoris'
                      : 'Ajouter aux favoris'}
                  </button>
                </div>

                <div className="lineup-detail-agent">
                  {selectedLineup.agentImage && (
                    <img
                      src={selectedLineup.agentImage}
                      alt={selectedLineup.agentName}
                    />
                  )}

                  <div>
                    <span className="eyebrow">AGENT</span>
                    <h3>{selectedLineup.agentName}</h3>
                  </div>
                </div>

                {selectedLineup.imageUrl && (
                  <div className="lineup-detail-image">
                    <img
                      src={selectedLineup.imageUrl}
                      alt={selectedLineup.title}
                    />
                  </div>
                )}

                <div className="lineup-detail-meta">
                  <div>
                    <span>MAP</span>
                    <strong>{selectedLineup.mapName}</strong>
                  </div>

                  <div>
                    <span>PLATEFORME</span>
                    <strong>{selectedLineup.platform}</strong>
                  </div>

                  <div>
                    <span>TYPE</span>
                    <strong>{selectedLineup.phase}</strong>
                  </div>

                  <div>
                    <span>AJOUTÉE LE</span>
                    <strong>{selectedLineup.createdAt}</strong>
                  </div>
                </div>

                <div className="lineup-detail-instructions">
                  <span className="eyebrow">EXPLICATION</span>
                  <h3>Comment réaliser cette lineup</h3>
                  <p>{selectedLineup.description}</p>
                </div>

                {selectedLineup.videoUrl && (
                  <a
                    className="small-action lineup-video-link"
                    href={selectedLineup.videoUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Voir la vidéo <ArrowUpRight size={14} />
                  </a>
                )}

              </div>
            ) : (
              <>
                <div className="lineups-hero">
                  <div>
                    <span className="eyebrow">
                      MIMI WORLD COMMUNITY
                    </span>

                    <h2>
                      Lineup library<span>.</span>
                    </h2>

                    <p>
                      Les meilleures lineups de la communauté, sur PC et
                      Console.
                    </p>
                  </div>

                  <div className="lineups-hero-icon">
                    <Target size={55} strokeWidth={1.3} />
                  </div>
                </div>

                <div className="lineups-toolbar">
                  <div>
                    <h3>Bibliothèque des lineups</h3>

                    <p>
                      {lineups.length} lineup
                      {lineups.length > 1 ? 's' : ''} enregistrée
                      {lineups.length > 1 ? 's' : ''}
                    </p>
                  </div>

                  <button
                    className="lineup-add-button"
                    onClick={() =>
                      setShowLineupForm((current) => !current)
                    }
                  >
                    {showLineupForm
                      ? 'Fermer'
                      : '+ Ajouter une lineup'}
                  </button>
                </div>

                {/* FORMULAIRE DE PUBLICATION */}
                {showLineupForm && (
                  <form
                    className="lineup-form"
                    onSubmit={addLineup}
                  >
                    <div className="lineup-form-heading">
                      <span className="eyebrow">COMMUNAUTÉ</span>

                      <h3>Ajouter une lineup</h3>

                      <p>
                        Partage tes astuces avec les autres membres de Mimi
                        World.
                      </p>
                    </div>

                    <label>
                      Nom de la lineup

                      <input
                        type="text"
                        value={lineupForm.title}
                        onChange={(event) =>
                          updateLineupForm('title', event.target.value)
                        }
                        placeholder="Ex : Flèche recon A"
                        required
                      />
                    </label>

                    <div className="lineup-form-row">
                      <label>
                        Plateforme

                        <select
                          value={lineupForm.platform}
                          onChange={(event) =>
                            updateLineupForm('platform', event.target.value)
                          }
                        >
                          <option value="PC">PC</option>
                          <option value="Console">Console</option>
                          <option value="Les deux">Les deux</option>
                        </select>
                      </label>

                      <label>
                        Type de lineup

                        <select
                          value={lineupForm.phase}
                          onChange={(event) =>
                            updateLineupForm('phase', event.target.value)
                          }
                        >
                          <option value="Attaque">Attaque</option>
                          <option value="Défense">Défense</option>
                          <option value="Post-plant">Post-plant</option>
                          <option value="Autre">Autre</option>
                        </select>
                      </label>
                    </div>

                    <div className="lineup-form-row">
                      <label>
                        Map

                        <select
                          value={lineupForm.mapUuid}
                          onChange={(event) =>
                            updateLineupForm('mapUuid', event.target.value)
                          }
                          required
                        >
                          <option value="">Choisir une map</option>

                          {maps.map((map) => (
                            <option key={map.uuid} value={map.uuid}>
                              {map.displayName}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label>
                        Agent

                        <select
                          value={lineupForm.agentUuid}
                          onChange={(event) =>
                            updateLineupForm('agentUuid', event.target.value)
                          }
                          required
                        >
                          <option value="">Choisir un agent</option>

                          {agents.map((agent) => (
                            <option key={agent.uuid} value={agent.uuid}>
                              {agent.displayName}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <label>
                      Explication de la lineup

                      <textarea
                        value={lineupForm.description}
                        onChange={(event) =>
                          updateLineupForm('description', event.target.value)
                        }
                        placeholder="Explique où te placer, où viser et comment lancer la compétence..."
                        rows="5"
                        required
                      />
                    </label>

                    <label>
                      Lien de l'image (facultatif)

                      <input
                        type="url"
                        value={lineupForm.imageUrl}
                        onChange={(event) =>
                          updateLineupForm('imageUrl', event.target.value)
                        }
                        placeholder="https://..."
                      />
                    </label>

                    <label>
                      Lien de la vidéo (facultatif)

                      <input
                        type="url"
                        value={lineupForm.videoUrl}
                        onChange={(event) =>
                          updateLineupForm('videoUrl', event.target.value)
                        }
                        placeholder="https://..."
                      />
                    </label>

                    <button
                      className="lineup-submit-button"
                      type="submit"
                      disabled={publishing}
                    >
                      {publishing
                        ? 'Publication...'
                        : 'Publier ma lineup'}
                    </button>

                    <p className="lineup-form-note">
                      Les lineups publiées sont enregistrées dans la base
                      commune de Mimi World.
                    </p>
                  </form>
                )}

                {/* FILTRES */}
                <div className="lineup-filters">
                  <div className="valorant-search-wrapper">
                    <Search size={17} />
                    <input
                      className="valorant-search"
                      type="search"
                      placeholder="Rechercher une lineup..."
                      value={lineupSearch}
                      onChange={(event) =>
                        setLineupSearch(event.target.value)
                      }
                    />
                  </div>

                  <div className="lineup-filter-row">
                    <select
                      value={lineupPlatform}
                      onChange={(event) =>
                        setLineupPlatform(event.target.value)
                      }
                    >
                      <option value="Tous">Toutes les plateformes</option>
                      <option value="PC">PC</option>
                      <option value="Console">Console</option>
                      <option value="Les deux">Les deux</option>
                    </select>

                    <select
                      value={lineupMap}
                      onChange={(event) =>
                        setLineupMap(event.target.value)
                      }
                    >
                      <option value="Toutes">Toutes les maps</option>

                      {maps.map((map) => (
                        <option key={map.uuid} value={map.displayName}>
                          {map.displayName}
                        </option>
                      ))}
                    </select>

                    <select
                      value={lineupAgent}
                      onChange={(event) =>
                        setLineupAgent(event.target.value)
                      }
                    >
                      <option value="Tous">Tous les agents</option>

                      {agents.map((agent) => (
                        <option key={agent.uuid} value={agent.displayName}>
                          {agent.displayName}
                        </option>
                      ))}
                    </select>

                    <select
                      value={lineupPhase}
                      onChange={(event) =>
                        setLineupPhase(event.target.value)
                      }
                    >
                      <option value="Toutes">Tous les types</option>
                      <option value="Attaque">Attaque</option>
                      <option value="Défense">Défense</option>
                      <option value="Post-plant">Post-plant</option>
                      <option value="Autre">Autre</option>
                    </select>
                  </div>
                </div>

                {lineupsError && (
                  <div className="api-message error-message">
                    {lineupsError}
                  </div>
                )}

                {/* LISTE DES LINEUPS */}
                {lineupsLoading ? (
                  <div className="api-message">
                    <span className="loading-spinner" />
                    Chargement des lineups...
                  </div>
                ) : filteredLineups.length > 0 ? (
                  <div className="lineups-grid">

                    {filteredLineups.map((lineup) => (
                      <article
                        className="lineup-card"
                        key={lineup.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => setSelectedLineup(lineup)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault()
                            setSelectedLineup(lineup)
                          }
                        }}
                      >
                        <div className="lineup-card-image">
                          {lineup.imageUrl ? (
                            <img
                              src={lineup.imageUrl}
                              alt={lineup.title}
                            />
                          ) : lineup.mapImage ? (
                            <img
                              src={lineup.mapImage}
                              alt={lineup.mapName}
                            />
                          ) : (
                            <div className="lineup-image-placeholder">
                              <Target size={40} />
                            </div>
                          )}

                          <span className="lineup-platform-tag">
                            {lineup.platform}
                          </span>
                        </div>

                        <div className="lineup-card-content">
                          <button
                            type="button"
                            className={`favorite-button ${
                              favoriteIds.includes(lineup.id) ? 'active' : ''
                            }`}
                            onClick={(event) =>
                              toggleFavorite(event, lineup.id)
                            }
                            disabled={favoriteLoading === lineup.id}
                            aria-label={
                              favoriteIds.includes(lineup.id)
                                ? 'Retirer des favoris'
                                : 'Ajouter aux favoris'
                            }
                          >
                            {favoriteLoading === lineup.id ? (
                              '...'
                            ) : (
                              <Heart
                                size={17}
                                fill={
                                  favoriteIds.includes(lineup.id)
                                    ? 'currentColor'
                                    : 'none'
                                }
                              />
                            )}
                          </button>

                          <div className="lineup-tags">
                            <span>{lineup.phase}</span>
                            <span>{lineup.mapName}</span>
                          </div>

                          <h3>{lineup.title}</h3>

                          <div className="lineup-agent">
                            {lineup.agentImage && (
                              <img
                                src={lineup.agentImage}
                                alt={lineup.agentName}
                              />
                            )}

                            <span>{lineup.agentName}</span>
                          </div>

                          <p>{lineup.description}</p>

                          <div className="lineup-card-footer">
                            <span>{lineup.createdAt}</span>
                            <span>
                              Voir la lineup <ArrowUpRight size={13} />
                            </span>
                          </div>
                        </div>
                      </article>
                    ))}

                  </div>
                ) : (
                  <div className="lineup-empty-state">
                    <Target size={42} strokeWidth={1.4} />

                    <h3>Aucune lineup pour le moment</h3>

                    <p>
                      Ajoute ta première lineup ou modifie les filtres pour
                      découvrir les publications.
                    </p>

                    <button
                      className="small-action"
                      onClick={() => setShowLineupForm(true)}
                    >
                      Ajouter une lineup <ArrowUpRight size={14} />
                    </button>
                  </div>
                )}

                <p className="lineup-storage-note">
                  Les publications sont partagées entre les visiteurs de
                  Mimi World.
                </p>

              </>
            )}

          </div>
        )}

      </section>
    </main>
  )
}
