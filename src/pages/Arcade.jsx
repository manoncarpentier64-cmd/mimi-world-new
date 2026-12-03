
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase'
import {
  Mic, VenetianMask, Palette, Brain, Gamepad2,
  ArrowUpRight, Lightbulb, Trophy, Users, ArrowLeft,
  RotateCcw, CheckCircle2, XCircle, Sparkles, Target,
  LoaderCircle, Medal, Crown, RefreshCw, Star
} from 'lucide-react'

const API = 'https://valorant-api.com/v1'

const quizQuestions = [
  { q: 'Quel agent possède une capacité appelée Résurrection ?', a: 'Sage', options: ['Sage', 'Skye', 'Clove', 'Reyna'] },
  { q: 'Quel agent peut utiliser un téléporteur ?', a: 'Omen', options: ['Omen', 'Sova', 'Brimstone', 'Gekko'] },
  { q: 'Quelle arme coûte le plus cher ?', a: 'Operator', options: ['Vandal', 'Phantom', 'Operator', 'Guardian'] },
  { q: 'Combien de joueurs y a-t-il dans une équipe en mode classique ?', a: '5', options: ['4', '5', '6', '7'] },
  { q: 'Quel agent est un initiateur ?', a: 'Sova', options: ['Jett', 'Sova', 'Sage', 'Viper'] },
  { q: 'Quelle arme possède un mode de tir automatique ?', a: 'Phantom', options: ['Sheriff', 'Guardian', 'Phantom', 'Marshal'] },
  { q: 'Quel agent utilise des pièges ?', a: 'Cypher', options: ['Cypher', 'Phoenix', 'Reyna', 'Neon'] },
  { q: 'Quelle monnaie permet d’acheter les armes ?', a: 'Crédits', options: ['Points', 'Crédits', 'Jetons', 'Tokens'] },
  { q: 'Quel agent peut lancer un mur de feu ?', a: 'Phoenix', options: ['Phoenix', 'Sova', 'Killjoy', 'Fade'] },
  { q: 'Quelle arme est un fusil à pompe ?', a: 'Judge', options: ['Judge', 'Vandal', 'Spectre', 'Bulldog'] },
  { q: 'Quel agent est un contrôleur ?', a: 'Brimstone', options: ['Brimstone', 'Jett', 'Sova', 'Chamber'] },
  { q: 'Quel agent peut utiliser un drone ?', a: 'Sova', options: ['Sova', 'Reyna', 'Sage', 'Raze'] },
]

const shuffle = array => [...array].sort(() => Math.random() - 0.5)

const games = [
  {
    id: 'voice',
    icon: Mic,
    number: '01',
    title: 'Devine la voix',
    category: 'AUDIO CHALLENGE',
    description: 'Écoute une réplique et retrouve quel agent Valorant se cache derrière cette voix.',
    difficulty: 'Écoute',
  },
  {
    id: 'agent',
    icon: VenetianMask,
    number: '02',
    title: 'Devine l’agent',
    category: 'MYSTERY CHALLENGE',
    description: 'Observe les indices et découvre quel agent se cache derrière les descriptions.',
    difficulty: 'Réflexion',
  },
  {
    id: 'skin',
    icon: Palette,
    number: '03',
    title: 'Devine le skin',
    category: 'COLLECTION CHALLENGE',
    description: 'Observe un skin et retrouve son nom parmi quatre propositions de la même arme.',
    difficulty: 'Observation',
  },
  {
    id: 'quiz',
    icon: Brain,
    number: '04',
    title: 'Quiz Valorant',
    category: 'KNOWLEDGE CHALLENGE',
    description: 'Réponds aux questions, accumule des points et teste tes connaissances.',
    difficulty: 'Culture gaming',
  },
]

const gameNames = {
  voice: 'Devine la voix',
  agent: 'Devine l’agent',
  skin: 'Devine le skin',
  quiz: 'Quiz Valorant',
}

function makeAgentQuestion(agents) {
  const agent = agents[Math.floor(Math.random() * agents.length)]
  const abilities = (agent.abilities || [])
    .filter(a => a.displayName && a.displayName !== 'Basic')
    .map(a => a.displayName)

  const clues = [
    `Mon rôle est : ${agent.role?.displayName || 'Inconnu'}.`,
    `Une de mes compétences s'appelle : ${abilities[0] || 'Compétence spéciale'}.`,
    `Une autre de mes compétences : ${abilities[1] || 'À découvrir'}.`,
  ]

  return {
    prompt: 'Quel agent suis-je ?',
    hint: shuffle(clues).slice(0, 2).join(' '),
    answer: agent.displayName,
    options: shuffle([
      agent.displayName,
      ...shuffle(agents.filter(a => a.uuid !== agent.uuid))
        .slice(0, 3).map(a => a.displayName)
    ]),
  }
}

function makeSkinQuestion(weapons) {
  const usable = weapons.filter(weapon => {
    const skins = (weapon.skins || []).filter(skin =>
      skin.displayName &&
      skin.displayIcon &&
      !skin.displayName.toLowerCase().includes('standard') &&
      !skin.displayName.toLowerCase().includes('random')
    )
    return skins.length >= 4
  })

  if (!usable.length) return null

  const weapon = usable[Math.floor(Math.random() * usable.length)]
  const skins = (weapon.skins || []).filter(skin =>
    skin.displayName &&
    skin.displayIcon &&
    !skin.displayName.toLowerCase().includes('standard') &&
    !skin.displayName.toLowerCase().includes('random')
  )

  const choices = shuffle(skins).slice(0, 4)
  const correct = choices[Math.floor(Math.random() * choices.length)]

  return {
    prompt: 'Quel est le nom de ce skin ?',
    answer: correct.displayName,
    image: correct.displayIcon,
    weapon: weapon.displayName,
    options: shuffle(choices.map(skin => skin.displayName)),
  }
}

function makeVoiceQuestion(voiceLines) {
  const line = voiceLines[Math.floor(Math.random() * voiceLines.length)]
  const otherAgents = [...new Set(
    voiceLines.map(item => item.agent).filter(agent => agent !== line.agent)
  )]

  return {
    prompt: 'À quel agent appartient cette voix ?',
    answer: line.agent,
    audio: line.audio,
    options: shuffle([line.agent, ...shuffle(otherAgents).slice(0, 3)]),
  }
}

function makeQuizQuestion(question) {
  return {
    prompt: question.q,
    answer: question.a,
    options: shuffle(question.options),
  }
}

export default function Arcade() {
  const [agents, setAgents] = useState([])
  const [weapons, setWeapons] = useState([])
  const [voiceLines, setVoiceLines] = useState([])
  const [loading, setLoading] = useState(true)
  const [apiError, setApiError] = useState(false)

  const [activeGame, setActiveGame] = useState(null)
  const [rounds, setRounds] = useState([])
  const [round, setRound] = useState(0)
  const [score, setScore] = useState(0)
  const [selected, setSelected] = useState(null)
  const [finished, setFinished] = useState(false)
  const [savingScore, setSavingScore] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')

  const [leaderboard, setLeaderboard] = useState([])
  const [leaderboardLoading, setLeaderboardLoading] = useState(true)
  const [leaderboardError, setLeaderboardError] = useState('')

  useEffect(() => {
    async function loadData() {
      try {
        const [agentResponse, weaponResponse] = await Promise.all([
          fetch(`${API}/agents?language=fr-FR&isPlayableCharacter=true`),
          fetch(`${API}/weapons?language=fr-FR`)
        ])

        if (!agentResponse.ok || !weaponResponse.ok) {
          throw new Error('Impossible de charger les données')
        }

        const agentData = await agentResponse.json()
        const weaponData = await weaponResponse.json()

        const validAgents = (agentData.data || []).filter(agent =>
          agent.displayName && agent.role
        )

        setAgents(validAgents)
        setWeapons(weaponData.data || [])

        const clips = validAgents.flatMap(agent =>
          (agent.voiceLine?.mediaList || [])
            .filter(media => media.wave)
            .map(media => ({
              agent: agent.displayName,
              audio: media.wave,
            }))
        )

        setVoiceLines(clips)
      } catch (error) {
        console.error(error)
        setApiError(true)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  async function loadLeaderboard() {
    setLeaderboardLoading(true)
    setLeaderboardError('')

    const { data, error } = await supabase
      .from('arcade_scores')
      .select('id, user_id, game_id, score, created_at')
      .order('score', { ascending: false })
      .order('created_at', { ascending: true })
      .limit(100)

    if (error) {
      console.error('Erreur classement :', error)
      setLeaderboard([])
      setLeaderboardError(error.message)
      setLeaderboardLoading(false)
      return
    }

    const userIds = [...new Set((data || []).map(item => item.user_id).filter(Boolean))]
    let profiles = []

    if (userIds.length) {
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('id, username')
        .in('id', userIds)

      if (profileError) {
        console.error('Erreur profils :', profileError)
      } else {
        profiles = profileData || []
      }
    }

    const profileMap = Object.fromEntries(
      profiles.map(profile => [profile.id, profile.username])
    )

    setLeaderboard((data || []).map(item => ({
      ...item,
      username: profileMap[item.user_id] || 'Joueur'
    })))

    setLeaderboardLoading(false)
  }

  useEffect(() => {
    loadLeaderboard()
  }, [])

  function createRounds(id) {
    if (id === 'agent' && agents.length >= 4) {
      return Array.from({ length: 10 }, () => makeAgentQuestion(agents))
    }

    if (id === 'skin') {
      const questions = []

      for (let i = 0; i < 10; i++) {
        const question = makeSkinQuestion(weapons)
        if (question) questions.push(question)
      }

      return questions
    }

    if (id === 'voice' && voiceLines.length >= 4) {
      return Array.from({ length: 10 }, () => makeVoiceQuestion(voiceLines))
    }

    if (id === 'quiz') {
      return shuffle(quizQuestions).slice(0, 10).map(makeQuizQuestion)
    }

    return []
  }

  function startGame(id) {
    const questions = createRounds(id)

    if (!questions.length) {
      setSaveMessage('Ce jeu n’a pas encore assez de données pour démarrer.')
      return
    }

    setRounds(questions)
    setActiveGame(id)
    setRound(0)
    setScore(0)
    setSelected(null)
    setFinished(false)
    setSavingScore(false)
    setSaveMessage('')

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function answerQuestion(option) {
    if (selected !== null) return

    setSelected(option)

    if (option === rounds[round].answer) {
      setScore(previous => previous + 1)
    }
  }

  async function saveFinalScore(finalScore) {
    setSavingScore(true)
    setSaveMessage('')

    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      setSaveMessage('Connecte-toi pour enregistrer ton score dans le classement.')
      setSavingScore(false)
      return
    }

    const { error } = await supabase
      .from('arcade_scores')
      .insert({
        user_id: user.id,
        game_id: activeGame,
        score: finalScore,
      })

    if (error) {
      console.error('Erreur enregistrement score :', error)
      setSaveMessage('Impossible d’enregistrer le score : ' + error.message)
    } else {
      setSaveMessage('Ton score a bien été enregistré dans le classement !')
      await loadLeaderboard()
    }

    setSavingScore(false)
  }

  async function nextQuestion() {
    if (round + 1 >= rounds.length) {
      setFinished(true)
      await saveFinalScore(score)
      return
    }

    setRound(previous => previous + 1)
    setSelected(null)
  }

  function leaveGame() {
    setActiveGame(null)
    setRounds([])
    setSelected(null)
    setFinished(false)
    setSaveMessage('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const currentQuestion = rounds[round]
  const currentGameInfo = games.find(game => game.id === activeGame)

  return (
    <>
      <style>{`
        .mw-arcade {
          --purple:#A855F7;
          --pink:#E879F9;
          --text:#F7F0FF;
          --muted:#B9A9C9;
          --panel:#171020;
          --panel-light:#21142D;
          --border:rgba(168,85,247,.23);
          min-height:100vh;
          padding-bottom:100px;
          color:var(--text);
          overflow:hidden;
          background:
            radial-gradient(ellipse at 10% 5%,rgba(168,85,247,.13),transparent 35%),
            radial-gradient(ellipse at 90% 30%,rgba(232,121,249,.08),transparent 32%),
            linear-gradient(180deg,#08060D 0%,#100A18 60%,#08060D 100%);
        }
        .mw-arcade *{box-sizing:border-box}
        .mw-arcade-hero{
          min-height:390px;padding:75px 7%;position:relative;
          display:flex;align-items:center;overflow:hidden;
          border-bottom:1px solid var(--border);
          background:radial-gradient(ellipse at 78% 50%,rgba(168,85,247,.18),transparent 37%),linear-gradient(115deg,#08060D,#21142D 58%,#100A18);
        }
        .mw-arcade-hero:after{
          content:'';position:absolute;inset:0;pointer-events:none;opacity:.15;
          background-image:radial-gradient(#C084FC 1px,transparent 1px);
          background-size:34px 34px;
          mask-image:linear-gradient(90deg,transparent,black);
        }
        .mw-arcade-hero-content{max-width:700px;position:relative;z-index:1}
        .mw-arcade-kicker,.mw-arcade-label{
          display:inline-flex;align-items:center;gap:9px;padding:9px 14px;
          color:#D8B4FE;border:1px solid rgba(168,85,247,.35);
          border-radius:30px;background:rgba(168,85,247,.09);
          font-size:10px;font-weight:900;letter-spacing:2px;
        }
        .mw-arcade-kicker svg{width:15px}
        .mw-arcade-hero h1{
          color:#F7F0FF;margin:25px 0 15px;
          font-size:clamp(53px,8vw,88px);line-height:.98;
          font-weight:950;letter-spacing:-4px;
        }
        .mw-arcade-hero h1 span{
          display:block;color:transparent;
          background:linear-gradient(90deg,#F7F0FF,#C084FC,#E879F9);
          -webkit-background-clip:text;background-clip:text;
        }
        .mw-arcade-hero p{max-width:530px;color:#B9A9C9;font-size:14px;line-height:1.9}
        .mw-arcade-hero-decoration{
          position:absolute;right:12%;top:50%;transform:translateY(-50%);
          width:260px;height:260px;display:grid;place-items:center;
        }
        .mw-arcade-gamepad{
          width:120px;height:120px;color:#C084FC;stroke-width:.9;
          filter:drop-shadow(0 0 28px rgba(168,85,247,.4));
          animation:arcadeFloat 4s ease-in-out infinite;
        }
        .mw-arcade-orbit{position:absolute;inset:0;border:1px solid rgba(168,85,247,.25);border-radius:50%}
        .mw-arcade-orbit.two{
          inset:35px;border-style:dashed;border-color:rgba(232,121,249,.4);
          animation:arcadeRotate 38s linear infinite;
        }
        .mw-arcade-main{max-width:1250px;margin:auto;padding:70px 30px 20px}
        .mw-arcade-heading{text-align:center;margin-bottom:38px}
        .mw-arcade-heading>span{color:#C084FC;font-size:10px;letter-spacing:3px;font-weight:900}
        .mw-arcade-heading h2{color:#F7F0FF;font-size:clamp(27px,4vw,39px);margin:12px 0}
        .mw-arcade-heading p{color:#B9A9C9;font-size:13px;line-height:1.8}
        .mw-arcade-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:15px;margin-bottom:55px}
        .mw-arcade-stat{
          display:flex;align-items:center;gap:15px;padding:19px;
          border:1px solid var(--border);border-radius:12px;
          background:linear-gradient(135deg,rgba(33,20,45,.9),rgba(8,6,13,.9));
        }
        .mw-arcade-stat-icon,.mw-arcade-icon{
          display:grid;place-items:center;color:#C084FC;
          border:1px solid rgba(168,85,247,.3);
          background:rgba(168,85,247,.1);border-radius:10px;
        }
        .mw-arcade-stat-icon{width:43px;height:43px;flex:0 0 43px}
        .mw-arcade-stat-icon svg{width:20px}
        .mw-arcade-stat strong{display:block;color:#F7F0FF;font-size:18px;font-weight:900}
        .mw-arcade-stat span{display:block;color:#B9A9C9;font-size:10px;margin-top:4px}
        .mw-arcade-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}
        .mw-arcade-card{
          min-height:285px;display:flex;flex-direction:column;padding:27px;
          border:1px solid var(--border);border-radius:15px;
          background:radial-gradient(ellipse at 90% 15%,rgba(168,85,247,.13),transparent 42%),linear-gradient(145deg,rgba(33,20,45,.96),rgba(8,6,13,.98));
          transition:.3s ease;
        }
        .mw-arcade-card:hover{
          transform:translateY(-6px);border-color:rgba(192,132,252,.65);
          box-shadow:0 18px 40px rgba(0,0,0,.3),0 0 25px rgba(168,85,247,.08);
        }
        .mw-arcade-card-top{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:25px}
        .mw-arcade-icon{width:58px;height:58px;border-radius:13px}
        .mw-arcade-icon svg{width:27px;height:27px}
        .mw-arcade-number{color:rgba(192,132,252,.45);font-size:33px;font-weight:950}
        .mw-arcade-category{color:#C084FC;font-size:9px;letter-spacing:1.9px;font-weight:900}
        .mw-arcade-card h3{color:#F7F0FF;font-size:21px;margin:13px 0 10px}
        .mw-arcade-card p{color:#B9A9C9;font-size:12px;line-height:1.9;margin:0 0 23px}
        .mw-arcade-card-footer{
          display:flex;align-items:center;justify-content:space-between;
          gap:12px;margin-top:auto;padding-top:15px;
          border-top:1px solid rgba(168,85,247,.16);
        }
        .mw-arcade-card-footer>span{display:inline-flex;align-items:center;gap:7px;color:#B9A9C9;font-size:10px}
        .mw-arcade-card-footer svg{width:14px;height:14px}
        .mw-arcade-play,.mw-game-next,.mw-arcade-ranking-link a,.mw-arcade-discord{
          color:#fff;background:linear-gradient(120deg,#9333EA,#6B21A8);
          border:1px solid rgba(192,132,252,.4);
        }
        .mw-arcade-play{
          display:inline-flex;align-items:center;justify-content:center;gap:8px;
          padding:10px 15px;border-radius:7px;font-size:10px;font-weight:900;cursor:pointer;
        }
        .mw-arcade-play:hover,.mw-game-next:hover,.mw-arcade-discord:hover,.mw-arcade-ranking-link a:hover{
          filter:brightness(1.15);box-shadow:0 0 20px rgba(168,85,247,.2);
        }
        .mw-arcade-play:disabled{opacity:.4;cursor:not-allowed}
        .mw-arcade-ranking{
          margin-top:75px;padding:35px;border:1px solid rgba(168,85,247,.28);
          border-radius:18px;
          background:radial-gradient(ellipse at 50% 0%,rgba(168,85,247,.14),transparent 55%),linear-gradient(145deg,#21142D,#08060D);
        }
        .mw-arcade-ranking-header{display:flex;justify-content:space-between;align-items:center;gap:20px;margin-bottom:30px}
        .mw-arcade-ranking-kicker{display:flex;align-items:center;gap:8px;color:#C084FC;font-size:10px;letter-spacing:2px;font-weight:900}
        .mw-arcade-ranking-header h2{color:#F7F0FF;font-size:clamp(24px,4vw,34px);margin:12px 0 7px}
        .mw-arcade-ranking-header p{color:#B9A9C9;font-size:12px;margin:0;line-height:1.7}
        .mw-arcade-refresh{
          display:flex;align-items:center;gap:8px;padding:11px 14px;
          border:1px solid rgba(168,85,247,.3);border-radius:8px;
          background:rgba(168,85,247,.08);color:#D8B4FE;
          font-size:11px;font-weight:800;cursor:pointer;
        }
        .mw-arcade-podium{
          display:grid;grid-template-columns:repeat(3,minmax(0,1fr));
          align-items:end;gap:14px;margin:35px auto 30px;max-width:760px;
        }
        .mw-arcade-podium-item{
          display:flex;flex-direction:column;align-items:center;text-align:center;
          padding:22px 10px;border:1px solid rgba(168,85,247,.2);
          border-radius:12px;background:rgba(8,6,13,.65);min-width:0;
        }
        .mw-arcade-podium-item.first{
          order:2;min-height:195px;border-color:rgba(192,132,252,.65);
          background:linear-gradient(180deg,rgba(168,85,247,.15),rgba(8,6,13,.8));
        }
        .mw-arcade-podium-item.second{order:1;min-height:165px}
        .mw-arcade-podium-item.third{order:3;min-height:145px}
        .mw-arcade-podium-crown{color:#C084FC;margin-bottom:10px}
        .mw-arcade-podium-crown svg{width:28px;height:28px}
        .mw-arcade-podium-rank{color:#C084FC;font-size:10px;font-weight:900;letter-spacing:1px;margin-bottom:9px}
        .mw-arcade-podium-name{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#F7F0FF;font-size:14px;font-weight:900}
        .mw-arcade-podium-score{color:#D8B4FE;font-size:20px;font-weight:950;margin-top:9px}
        .mw-arcade-ranking-empty,.mw-arcade-ranking-loading{text-align:center;padding:35px 15px;color:#B9A9C9;font-size:12px;line-height:1.8}
        .mw-arcade-ranking-loading svg{color:#C084FC;animation:arcadeRotate 1.5s linear infinite}
        .mw-arcade-ranking-list{display:flex;flex-direction:column;gap:8px}
        .mw-arcade-ranking-row{
          display:grid;grid-template-columns:42px minmax(0,1fr) auto;
          align-items:center;gap:12px;padding:13px 15px;
          border:1px solid rgba(168,85,247,.13);border-radius:9px;background:rgba(8,6,13,.55);
        }
        .mw-arcade-ranking-position{
          display:grid;place-items:center;width:32px;height:32px;border-radius:8px;
          color:#C084FC;background:rgba(168,85,247,.1);font-weight:900;font-size:12px;
        }
        .mw-arcade-ranking-player{min-width:0}
        .mw-arcade-ranking-player strong{display:block;color:#F7F0FF;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .mw-arcade-ranking-player span{display:block;color:#B9A9C9;font-size:10px;margin-top:4px}
        .mw-arcade-ranking-points{color:#D8B4FE;font-size:13px;font-weight:900;white-space:nowrap}
        .mw-arcade-ranking-link{display:flex;justify-content:center;margin-top:25px}
        .mw-arcade-ranking-link a{
          display:inline-flex;align-items:center;gap:10px;padding:14px 22px;
          border-radius:8px;text-decoration:none;font-size:11px;font-weight:900;
        }
        .mw-arcade-community{
          display:grid;grid-template-columns:1fr auto;align-items:center;gap:30px;
          margin-top:70px;padding:38px;border:1px solid rgba(168,85,247,.3);
          border-radius:17px;background:linear-gradient(120deg,#21142D,#08060D);
        }
        .mw-arcade-community h2{color:#F7F0FF;font-size:28px;margin:13px 0 9px}
        .mw-arcade-community p{max-width:550px;color:#B9A9C9;font-size:12px;line-height:1.9}
        .mw-arcade-discord{
          display:inline-flex;align-items:center;gap:10px;padding:15px 20px;
          border-radius:8px;text-decoration:none;font-size:11px;font-weight:900;
        }
        .mw-arcade-bottom-note{display:flex;justify-content:center;gap:9px;margin-top:35px;color:#B9A9C9;font-size:10px;letter-spacing:1px}
        .mw-game{max-width:850px;margin:0 auto;padding:35px 20px 70px}
        .mw-game-back{display:inline-flex;align-items:center;gap:8px;color:#C084FC;background:transparent;border:0;cursor:pointer;font-size:12px;margin-bottom:25px}
        .mw-game-panel{
          padding:30px;border:1px solid rgba(168,85,247,.28);
          border-radius:16px;background:linear-gradient(145deg,rgba(33,20,45,.97),rgba(8,6,13,.99));
        }
        .mw-game-top{display:flex;justify-content:space-between;gap:15px;align-items:center;margin-bottom:22px}
        .mw-game-top span{color:#B9A9C9;font-size:11px}
        .mw-game-score{color:#D8B4FE!important;font-weight:900}
        .mw-game-progress{height:5px;background:rgba(168,85,247,.13);border-radius:10px;overflow:hidden;margin-bottom:30px}
        .mw-game-progress div{height:100%;background:linear-gradient(90deg,#9333EA,#E879F9);transition:width .3s}
        .mw-game-panel h2{color:#F7F0FF;font-size:clamp(22px,4vw,30px);margin:0 0 12px}
        .mw-game-prompt{color:#B9A9C9;font-size:13px;line-height:1.8;margin-bottom:22px}
        .mw-game-hint{
          padding:15px;border:1px solid rgba(168,85,247,.25);border-radius:9px;
          background:rgba(168,85,247,.08);color:#D8B4FE;
          font-size:13px;line-height:1.8;margin-bottom:20px;
        }
        .mw-game-image{
          display:block;width:min(100%,390px);height:210px;object-fit:contain;
          margin:15px auto 25px;padding:15px;border:1px solid rgba(168,85,247,.2);
          border-radius:12px;background:radial-gradient(ellipse,rgba(168,85,247,.1),transparent 70%);
        }
        .mw-game-weapon{color:#C084FC;text-align:center;font-size:11px;letter-spacing:2px;font-weight:900;margin-top:-12px;margin-bottom:20px}
        .mw-game-audio{width:100%;margin:15px 0 25px;accent-color:#A855F7}
        .mw-game-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
        .mw-game-option{
          min-height:55px;padding:14px;color:#F7F0FF;
          border:1px solid rgba(168,85,247,.22);border-radius:9px;
          background:rgba(8,6,13,.75);text-align:left;font-size:12px;
          font-weight:700;cursor:pointer;transition:.2s ease;
        }
        .mw-game-option:hover:not(:disabled){border-color:#A855F7;background:rgba(168,85,247,.1)}
        .mw-game-option:disabled{cursor:default;opacity:.85}
        .mw-game-option.correct{border-color:#5BD6A2;background:rgba(47,180,123,.14);color:#A5F2D0}
        .mw-game-option.wrong{border-color:#ED8C9A;background:rgba(220,80,100,.14);color:#FFB6C0}
        .mw-game-feedback{display:flex;align-items:center;gap:10px;margin-top:20px;padding:14px;border-radius:9px;font-size:12px}
        .mw-game-feedback.good{color:#A5F2D0;background:rgba(47,180,123,.12)}
        .mw-game-feedback.bad{color:#FFB6C0;background:rgba(220,80,100,.12)}
        .mw-game-next{
          width:100%;display:flex;align-items:center;justify-content:center;gap:9px;
          margin-top:20px;padding:15px;border-radius:8px;font-weight:900;cursor:pointer;
        }
        .mw-game-next:disabled{opacity:.55;cursor:not-allowed}
        .mw-game-result{text-align:center;padding:30px 10px}
        .mw-game-result-icon{
          width:75px;height:75px;display:grid;place-items:center;margin:0 auto 20px;
          border-radius:50%;color:#C084FC;background:rgba(168,85,247,.1);
          border:1px solid rgba(168,85,247,.35);
        }
        .mw-game-result strong{display:block;color:#C084FC;font-size:45px;margin:15px}
        .mw-game-result p{color:#B9A9C9;font-size:13px;line-height:1.8}
        .mw-game-loading{display:flex;justify-content:center;align-items:center;gap:12px;padding:45px;color:#C084FC;font-size:13px}
        .mw-game-save{margin-top:15px;color:#A5F2D0;font-size:12px;line-height:1.7}
        .mw-game-leaderboard{margin-top:35px;padding-top:25px;border-top:1px solid rgba(168,85,247,.2)}
        .mw-game-leaderboard h3{display:flex;align-items:center;gap:9px;color:#D8B4FE;font-size:15px}
        .mw-game-player{
          display:flex;justify-content:space-between;gap:12px;padding:10px 12px;
          margin-top:7px;border:1px solid rgba(168,85,247,.15);
          border-radius:8px;background:rgba(168,85,247,.05);color:#B9A9C9;font-size:11px;
        }
        .mw-game-player strong{color:#F7F0FF}
        .mw-game-result-link{color:#C084FC;text-decoration:underline;font-size:12px}
        @keyframes arcadeRotate{to{transform:rotate(360deg)}}
        @keyframes arcadeFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}
        @media(max-width:850px){.mw-arcade-hero-decoration{right:-35px;opacity:.4}}
        @media(max-width:600px){
          .mw-arcade-hero{min-height:350px;padding:60px 22px}
          .mw-arcade-hero h1{font-size:53px;letter-spacing:-2px}
          .mw-arcade-hero p{font-size:12px}
          .mw-arcade-hero-decoration{width:180px;height:180px;right:-70px;top:75%;opacity:.2}
          .mw-arcade-gamepad{width:80px}
          .mw-arcade-main{padding:55px 16px 10px}
          .mw-arcade-stats{gap:8px}
          .mw-arcade-stat{flex-direction:column;align-items:flex-start;gap:8px;padding:12px}
          .mw-arcade-stat-icon{width:34px;height:34px;flex-basis:34px}
          .mw-arcade-stat strong{font-size:14px}
          .mw-arcade-stat span{font-size:9px}
          .mw-arcade-grid{grid-template-columns:1fr}
          .mw-arcade-card{min-height:250px;padding:22px}
          .mw-arcade-community{grid-template-columns:1fr;padding:24px}
          .mw-arcade-discord{justify-content:center}
          .mw-arcade-ranking{padding:22px 15px;margin-top:55px}
          .mw-arcade-ranking-header{align-items:flex-start;flex-direction:column}
          .mw-arcade-podium{gap:7px}
          .mw-arcade-podium-item{padding:17px 5px}
          .mw-arcade-podium-name{font-size:11px}
          .mw-arcade-podium-score{font-size:16px}
          .mw-arcade-ranking-row{grid-template-columns:34px minmax(0,1fr) auto;padding:11px 9px;gap:8px}
          .mw-arcade-ranking-points{font-size:11px}
          .mw-game{padding:25px 13px 50px}
          .mw-game-panel{padding:20px 15px}
          .mw-game-options{grid-template-columns:1fr}
          .mw-game-image{height:165px}
          .mw-game-top{flex-wrap:wrap}
        }
      `}</style>

      <main className="mw-arcade">
        <section className="mw-arcade-hero">
          <div className="mw-arcade-hero-content">
            <div className="mw-arcade-kicker">
              <Sparkles /> MIMI WORLD · GAMING ARCADE
            </div>
            <h1>THE <span>ARCADE.</span></h1>
            <p>Bienvenue dans ton espace de défis. Teste tes connaissances, découvre les jeux de Mimi World et bats ton propre record !</p>
          </div>
          <div className="mw-arcade-hero-decoration" aria-hidden="true">
            <div className="mw-arcade-orbit" />
            <div className="mw-arcade-orbit two" />
            <Gamepad2 className="mw-arcade-gamepad" />
          </div>
        </section>

        {activeGame ? (
          <section className="mw-game">
            <button className="mw-game-back" onClick={leaveGame}>
              <ArrowLeft /> Retour à l'Arcade
            </button>

            <div className="mw-game-panel">
              {finished ? (
                <div className="mw-game-result">
                  <div className="mw-game-result-icon"><Trophy /></div>
                  <div className="mw-arcade-label">PARTIE TERMINÉE</div>
                  <h2>{currentGameInfo?.title}</h2>
                  <strong>{score} / {rounds.length}</strong>
                  <p>
                    {score === rounds.length ? 'Incroyable ! Tu as fait un sans-faute !' :
                      score >= 7 ? 'Excellent résultat ! Tu connais bien Valorant.' :
                      score >= 4 ? 'Bien joué ! Tu peux encore progresser.' :
                      'Une autre partie pour faire mieux ?'}
                  </p>
                  <div className="mw-game-save">
                    {savingScore ? 'Enregistrement du score...' : saveMessage}
                  </div>
                  <button className="mw-game-next" disabled={savingScore} onClick={() => startGame(activeGame)}>
                    <RotateCcw size={16} /> Rejouer
                  </button>
                  <button className="mw-game-back" onClick={leaveGame} style={{ marginTop: 18 }}>
                    Choisir un autre jeu
                  </button>
                  <div className="mw-game-leaderboard">
                    <h3><Medal /> Classement Arcade</h3>
                    {leaderboard.length === 0 ? <p>Pas encore de score enregistré.</p> :
                      leaderboard.slice(0, 5).map((item, index) => (
                        <div className="mw-game-player" key={item.id}>
                          <span>{index + 1}. <strong>{item.username}</strong></span>
                          <span>{item.score} pts · {gameNames[item.game_id] || item.game_id}</span>
                        </div>
                      ))}
                    <p><Link className="mw-game-result-link" to="/leaderboard">Voir le classement complet</Link></p>
                  </div>
                </div>
              ) : currentQuestion ? (
                <>
                  <div className="mw-game-top">
                    <span>{currentGameInfo?.title}</span>
                    <span className="mw-game-score"><Trophy size={14} /> {score} point{score > 1 ? 's' : ''}</span>
                    <span>Manche {round + 1} / {rounds.length}</span>
                  </div>
                  <div className="mw-game-progress">
                    <div style={{ width: `${((round + 1) / rounds.length) * 100}%` }} />
                  </div>
                  <h2>{currentQuestion.prompt}</h2>
                  <p className="mw-game-prompt">Choisis la bonne réponse parmi les propositions.</p>
                  {currentQuestion.hint && <div className="mw-game-hint"><Sparkles size={16} /> Indice : {currentQuestion.hint}</div>}
                  {currentQuestion.image && <>
                    <img className="mw-game-image" src={currentQuestion.image} alt="Skin Valorant à deviner" />
                    <div className="mw-game-weapon">{currentQuestion.weapon}</div>
                  </>}
                  {currentQuestion.audio && <audio className="mw-game-audio" controls src={currentQuestion.audio}>Ton navigateur ne prend pas en charge l'audio.</audio>}
                  <div className="mw-game-options">
                    {currentQuestion.options.map((option, index) => {
                      const isCorrect = option === currentQuestion.answer
                      const isSelected = selected === option
                      let className = 'mw-game-option'
                      if (selected !== null && isCorrect) className += ' correct'
                      else if (isSelected && !isCorrect) className += ' wrong'

                      return (
                        <button key={`${option}-${index}`} className={className} disabled={selected !== null} onClick={() => answerQuestion(option)}>
                          {option}
                        </button>
                      )
                    })}
                  </div>
                  {selected !== null && <>
                    <div className={`mw-game-feedback ${selected === currentQuestion.answer ? 'good' : 'bad'}`}>
                      {selected === currentQuestion.answer ? <CheckCircle2 /> : <XCircle />}
                      {selected === currentQuestion.answer ? 'Bonne réponse ! Tu gagnes un point.' : `Pas tout à fait ! La bonne réponse était : ${currentQuestion.answer}`}
                    </div>
                    <button className="mw-game-next" disabled={savingScore} onClick={nextQuestion}>
                      {round + 1 === rounds.length ? 'Voir mon résultat' : 'Question suivante'} <ArrowUpRight size={16} />
                    </button>
                  </>}
                </>
              ) : <div className="mw-game-loading">Préparation de la partie...</div>}
            </div>
          </section>
        ) : (
          <div className="mw-arcade-main">
            <section className="mw-arcade-heading">
              <span>CHOOSE YOUR CHALLENGE</span>
              <h2>À toi de jouer.</h2>
              <p>Choisis un jeu et tente de faire le meilleur score.</p>
            </section>

            <section className="mw-arcade-stats">
              <div className="mw-arcade-stat"><div className="mw-arcade-stat-icon"><Gamepad2 /></div><div><strong>04</strong><span>Mini-jeux disponibles</span></div></div>
              <div className="mw-arcade-stat"><div className="mw-arcade-stat-icon"><Trophy /></div><div><strong>10</strong><span>Manches par partie</span></div></div>
              <div className="mw-arcade-stat"><div className="mw-arcade-stat-icon"><Users /></div><div><strong>Solo</strong><span>Défis personnels</span></div></div>
            </section>

            <section>
              <div className="mw-arcade-heading">
                <span>THE GAME COLLECTION</span>
                <h2>La sélection Mimi World.</h2>
                <p>Quatre défis pour tester tes connaissances sur Valorant.</p>
              </div>

              {apiError && <div className="mw-game-hint">Impossible de récupérer les données Valorant. Le Quiz reste disponible.</div>}

              <div className="mw-arcade-grid">
                {games.map(game => {
                  const Icon = game.icon
                  const unavailable =
                    (game.id === 'agent' && (loading || agents.length < 4)) ||
                    (game.id === 'skin' && (loading || weapons.length === 0)) ||
                    (game.id === 'voice' && (loading || voiceLines.length < 4))

                  return (
                    <article className="mw-arcade-card" key={game.id}>
                      <div className="mw-arcade-card-top">
                        <div className="mw-arcade-icon"><Icon /></div>
                        <span className="mw-arcade-number">{game.number}</span>
                      </div>
                      <div className="mw-arcade-category">{game.category}</div>
                      <h3>{game.title}</h3>
                      <p>{game.description}</p>
                      <div className="mw-arcade-card-footer">
                        <span><Target /> {game.difficulty}</span>
                        <button className="mw-arcade-play" disabled={unavailable} onClick={() => startGame(game.id)}>
                          {loading && game.id !== 'quiz' ? 'Chargement...' : unavailable ? 'Indisponible' : 'Jouer'} <ArrowUpRight />
                        </button>
                      </div>
                    </article>
                  )
                })}
              </div>
            </section>

            <section className="mw-arcade-ranking">
              <div className="mw-arcade-ranking-header">
                <div>
                  <div className="mw-arcade-ranking-kicker"><Trophy /> MIMI WORLD · HALL OF FAME</div>
                  <h2>Le classement Arcade.</h2>
                  <p>Les meilleurs scores réalisés dans les mini-jeux de la communauté.</p>
                </div>
                <button className="mw-arcade-refresh" onClick={loadLeaderboard}>
                  <RefreshCw /> Actualiser
                </button>
              </div>

              {leaderboardLoading ? (
                <div className="mw-arcade-ranking-loading"><LoaderCircle /> Chargement du classement...</div>
              ) : leaderboardError ? (
                <div className="mw-arcade-ranking-empty">
                  <p>Le classement n'a pas pu être chargé.</p>
                  <span>{leaderboardError}</span>
                </div>
              ) : leaderboard.length === 0 ? (
                <div className="mw-arcade-ranking-empty">
                  <Trophy size={30} />
                  <p>Aucun score pour le moment.</p>
                  <span>Joue à un mini-jeu pour apparaître dans le classement !</span>
                </div>
              ) : (
                <>
                  <div className="mw-arcade-podium">
                    {leaderboard.slice(0, 3).map((player, index) => (
                      <div className={`mw-arcade-podium-item ${['first', 'second', 'third'][index]}`} key={player.id}>
                        <div className="mw-arcade-podium-crown">
                          {index === 0 ? <Crown /> : index === 1 ? <Medal /> : <Star />}
                        </div>
                        <div className="mw-arcade-podium-rank">{['1ER', '2ÈME', '3ÈME'][index]}</div>
                        <div className="mw-arcade-podium-name">{player.username}</div>
                        <div className="mw-arcade-podium-score">{player.score} <small>PTS</small></div>
                      </div>
                    ))}
                  </div>
                  <div className="mw-arcade-ranking-list">
                    {leaderboard.slice(3, 10).map((player, index) => (
                      <div className="mw-arcade-ranking-row" key={player.id}>
                        <div className="mw-arcade-ranking-position">{index + 4}</div>
                        <div className="mw-arcade-ranking-player">
                          <strong>{player.username}</strong>
                          <span>{gameNames[player.game_id] || player.game_id}</span>
                        </div>
                        <div className="mw-arcade-ranking-points">{player.score} pts</div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              <div className="mw-arcade-ranking-link">
                <Link to="/leaderboard">Voir le classement complet <ArrowUpRight /></Link>
              </div>
            </section>

            <section className="mw-arcade-community">
              <div>
                <div className="mw-arcade-label"><Lightbulb /> TON IDÉE COMPTE</div>
                <h2>Un jeu à proposer ?</h2>
                <p>Tu as une idée de quiz, de défi ou d'un nouveau mini-jeu ? Propose-la à la communauté Mimi World.</p>
              </div>
              <a href="https://discord.gg/xgNwcyFWp" target="_blank" rel="noreferrer" className="mw-arcade-discord">
                <Users /> Proposer une idée <ArrowUpRight />
              </a>
            </section>

            <div className="mw-arcade-bottom-note"><Sparkles /> MIMI WORLD · GAMING EXPERIENCE</div>
          </div>
        )}
      </main>
    </>
  )
}
