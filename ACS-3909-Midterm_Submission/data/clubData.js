const manager = {
  name: "José Mourinho",
  role: "Head Coach",
  nationality: "Portugal",
  age: 63,
  appointed: "June 2026",
  formation: "4-2-3-1",
  image: "/images/mourinho.jpeg",
  biography:
    'José Mourinho, famously known as "The Special One", is a legendary Portuguese football manager and former player widely regarded as one of the most successful managers in football history. Having previously led Los Blancos from 2010 to 2013, Mourinho made his blockbuster return to Real Madrid on a three-year deal, taking charge of the squad to pursue further elite titles.',
  honours: [
    "La Liga (1)",
    "Copa del Rey (1)",
    "Supercopa de España (1)"
  ]
};

const stadium = {
  name: "Santiago Bernabéu Stadium",
  location: "Madrid, Spain",
  opened: "December 14, 1947",
  capacity: "~85,000",
  owner: "Real Madrid CF",
  pitchType: "Retractable Grass",
  image: "/images/bernabeu.jpeg",
  about:
    "The Santiago Bernabéu Stadium is the iconic home arena of Real Madrid. Named after the legendary club president Santiago Bernabéu, it is recognized as one of the most famous and prestigious football venues in the world. Having undergone massive state-of-the-art modernizations, including a retractable roof and pitch system. The stadium now stands as a multi-purpose architectural marvel capable of hosting global sporting events, concerts, and entertainment spectacles.",
  features: [
    { icon: "🏟️", label: "State-of-the-art Retractable Roof" },
    { icon: "🌿", label: "Innovative Retractable Pitch System" },
    { icon: "🔄", label: "360-degree Video Scoreboard" },
    { icon: "⭐", label: "UEFA Category 4 Stadium" }
  ]
};

const history = {
  title: "Real Madrid C.F. History",
  founded: "March 6, 1902",
  nickname: "Los Blancos, Los Merengues",
  firstPresident: "Juan Padrós",
  clubOfCentury: "Awarded 2000",
  legacy:
    'Real Madrid Club de Fútbol has grown to become one of the most widely supported and decorated football clubs in the world. Officially founded in 1902 as Madrid Football Club, the club was granted the royal title ("Real") by King Alfonso XIII in 1920. Throughout its storied history, Real Madrid has established an unprecedented standard of excellence, dominating both Spanish and European football.',
  trophies: [
    { slug: "champions-league", name: "UEFA Champions League", count: "15 Titles", image: "/images/trophy_ucl.jpeg" },
    { slug: "la-liga", name: "La Liga", count: "36 Titles", image: "/images/trophy_laliga.jpeg" },
    { slug: "copa-del-rey", name: "Copa del Rey", count: "20 Titles", image: "/images/trophy_copa.jpeg" },
    { slug: "club-world-cup", name: "FIFA Club World Cup", count: "5 Titles", image: "/images/trophy_cwc.jpeg" },
    { slug: "uefa-super-cup", name: "UEFA Super Cup", count: "6 Titles", image: "/images/trophy_supercup.jpeg" },
    { slug: "supercopa-de-espana", name: "Supercopa de España", count: "13 Titles", image: "/images/trophy_supercopa.jpeg" }
  ]
};

module.exports = {
  manager,
  stadium,
  history
};