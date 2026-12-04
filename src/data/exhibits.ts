import type { Exhibit, Localized } from '@/src/types/museum'

const bi = (fr: string, en: string): Localized => ({ fr, en })
const same = (value: string): Localized => ({ fr: value, en: value })

export const EXHIBITS: Exhibit[] = [
  {
    id: 'arc-2006-hpv',
    year: 2006,
    era: 'archive',
    category: 'health',
    title: bi('Premier vaccin contre le papillomavirus', 'First vaccine against human papillomavirus'),
    summary: bi(
      'Un vaccin qui prévient les infections à papillomavirus, principale cause des cancers du col de l’utérus.',
      'A vaccine that prevents papillomavirus infections, the main cause of cervical cancer.',
    ),
    story: bi(
      'Approuvé en 2006, ce vaccin ouvre la voie à une prévention ciblée du cancer du col de l’utérus. Les campagnes de vaccination des adolescentes en font l’un des premiers vaccins conçus pour prévenir un cancer.',
      'Approved in 2006, this vaccine opened the way to targeted prevention of cervical cancer. Adolescent vaccination campaigns made it one of the first vaccines designed to prevent a cancer.',
    ),
    impact: [
      { label: bi('Pays ayant introduit la vaccination', 'Countries that introduced vaccination'), value: '100+' },
      { label: bi('Âge recommandé (ans)', 'Recommended age (years)'), value: '9–14' },
    ],
    fiche: [
      { label: bi('Cote', 'Reference'), value: same('ARC-2006-017') },
      { label: bi('Source', 'Source'), value: bi('Registre de santé publique', 'Public health register') },
    ],
    baseIntegrity: 88,
  },
  {
    id: 'arc-2007-iphone',
    year: 2007,
    era: 'archive',
    category: 'tech',
    title: bi('Lancement de l’iPhone', 'iPhone launch'),
    summary: bi(
      'Un écran tactile unique remplace claviers et stylets : le téléphone devient un ordinateur de poche.',
      'A single touchscreen replaces keyboards and styluses: the phone becomes a pocket computer.',
    ),
    story: bi(
      'Présenté en janvier 2007 puis commercialisé en juin, il redéfinit l’interface mobile et prépare l’ère des applications, ouverte en 2008.',
      'Unveiled in January 2007 and released in June, it redefined the mobile interface and prepared the era of apps, opened in 2008.',
    ),
    impact: [
      { label: bi('Année d’ouverture aux applications tierces', 'Year third-party apps opened'), value: '2008' },
    ],
    fiche: [
      { label: bi('Cote', 'Reference'), value: same('ARC-2007-044') },
      { label: bi('Source', 'Source'), value: bi('Archive produit', 'Product archive') },
    ],
    baseIntegrity: 96,
  },
  {
    id: 'arc-2015-paris',
    year: 2015,
    era: 'archive',
    category: 'ecology',
    title: bi('Accord de Paris sur le climat', 'Paris Agreement on climate'),
    summary: bi(
      '196 pays s’engagent à limiter le réchauffement nettement sous 2 °C.',
      '196 countries commit to keeping global warming well below 2 °C.',
    ),
    story: bi(
      'Adopté le 12 décembre 2015 lors de la COP21, l’accord fixe l’objectif de limiter la hausse des températures nettement sous 2 °C, avec des efforts pour rester sous 1,5 °C.',
      'Adopted on 12 December 2015 at COP21, the agreement sets the goal of keeping warming well below 2 °C, with efforts to stay under 1.5 °C.',
    ),
    impact: [
      { label: bi('Parties à l’accord initial', 'Parties to the initial agreement'), value: '196' },
      { label: bi('Objectif haut (°C)', 'Upper goal (°C)'), value: '1,5' },
    ],
    fiche: [
      { label: bi('Cote', 'Reference'), value: same('ARC-2015-101') },
      {
        label: bi('Source', 'Source'),
        value: bi('Convention-cadre sur les changements climatiques', 'UN climate convention framework'),
      },
    ],
    baseIntegrity: 81,
  },
  {
    id: 'arc-2016-ross-sea',
    year: 2016,
    era: 'archive',
    category: 'ecology',
    title: bi('Création de la plus grande aire marine protégée', 'Creation of the largest marine protected area'),
    summary: bi(
      'Plus de 1,5 million de km² de l’océan Austral placés sous protection.',
      'Over 1.5 million km² of the Southern Ocean placed under protection.',
    ),
    story: bi(
      'En octobre 2016, la commission chargée de la faune marine antarctique crée l’aire marine protégée de la mer de Ross. La pêche y est encadrée et un écosystème unique est préservé.',
      'In October 2016, the commission overseeing Antarctic marine life created the Ross Sea marine protected area. Fishing is restricted and a unique ecosystem is preserved.',
    ),
    impact: [{ label: bi('Surface protégée (km²)', 'Protected area (km²)'), value: '1,55 M' }],
    fiche: [
      { label: bi('Cote', 'Reference'), value: same('ARC-2016-058') },
      {
        label: bi('Source', 'Source'),
        value: bi('Commission antarctique de la faune marine', 'Antarctic marine living resources commission'),
      },
    ],
    baseIntegrity: 92,
  },
  {
    id: 'arc-2016-alphago',
    year: 2016,
    era: 'archive',
    category: 'tech',
    title: bi('AlphaGo bat un champion du jeu de go', 'AlphaGo beats a Go champion'),
    summary: bi(
      'Le programme de DeepMind s’impose 4 à 1 face à Lee Sedol, champion du monde.',
      'DeepMind’s program wins 4–1 against world champion Lee Sedol.',
    ),
    story: bi(
      'En mars 2016 à Séoul, AlphaGo remporte la série. Une victoire qui montre la puissance de l’apprentissage profond et pose la question de son contrôle.',
      'In March 2016 in Seoul, AlphaGo wins the series. A victory that shows the power of deep learning and raises the question of how to keep it under control.',
    ),
    impact: [{ label: bi('Victoires sur 5 parties', 'Wins out of 5 games'), value: '4' }],
    fiche: [
      { label: bi('Cote', 'Reference'), value: same('ARC-2016-031') },
      { label: bi('Source', 'Source'), value: bi('Archives de DeepMind', 'DeepMind archives') },
    ],
    baseIntegrity: 74,
  },
  {
    id: 'arc-2006-handicap',
    year: 2006,
    era: 'archive',
    category: 'society',
    title: bi(
      'Convention des Nations unies sur les droits des personnes handicapées',
      'UN Convention on the Rights of Persons with Disabilities',
    ),
    summary: bi(
      'Un texte juridique qui fait des personnes handicapées des sujets de droits à part entière.',
      'A legal text that makes persons with disabilities full holders of rights.',
    ),
    story: bi(
      'Adoptée en décembre 2006 et entrée en vigueur en 2008, la convention fait passer le handicap d’une logique d’assistance à une logique de droits humains.',
      'Adopted in December 2006 and in force from 2008, the convention shifts disability from a logic of assistance to one of human rights.',
    ),
    impact: [{ label: bi('Entrée en vigueur', 'Entry into force'), value: '2008' }],
    fiche: [
      { label: bi('Cote', 'Reference'), value: same('ARC-2006-112') },
      { label: bi('Source', 'Source'), value: bi('Assemblée générale des Nations unies', 'UN General Assembly') },
    ],
    baseIntegrity: 67,
  },
  {
    id: 'arc-2020-arn-messager',
    year: 2020,
    era: 'archive',
    category: 'health',
    title: bi('Vaccins à ARN messager déployés en moins d’un an', 'mRNA vaccines deployed in under a year'),
    summary: bi(
      'Des vaccins contre la COVID-19 conçus et autorisés pendant la pandémie.',
      'COVID-19 vaccines designed and authorized during the pandemic.',
    ),
    story: bi(
      'Face à la COVID-19, la technologie de l’ARN messager permet de concevoir des vaccins en quelques semaines, puis de les produire à grande échelle. Elle ouvre la voie à d’autres vaccins et thérapies.',
      'Facing COVID-19, messenger RNA technology made it possible to design vaccines within weeks and then produce them at scale. It opened the way to other vaccines and therapies.',
    ),
    impact: [{ label: bi('Année de première autorisation', 'Year of first authorization'), value: '2020' }],
    fiche: [
      { label: bi('Cote', 'Reference'), value: same('ARC-2020-204') },
      {
        label: bi('Source', 'Source'),
        value: bi('Autorités sanitaires internationales', 'International health authorities'),
      },
    ],
    baseIntegrity: 62,
  },
  {
    id: 'fut-2027-corridor',
    year: 2027,
    era: 'future',
    category: 'ecology',
    title: bi('Corridor forestier transcontinental restauré', 'Restored transcontinental forest corridor'),
    summary: bi(
      'Une bande de forêt reconnectée traverse trois continents pour laisser passer la faune.',
      'A reconnected strip of forest crosses three continents so wildlife can move through.',
    ),
    story: bi(
      'Entre 2027 et 2033, des millions d’arbres relient des massifs longtemps isolés. Les espèces migratrices retrouvent des routes sûres et les sols dégradés se régénèrent.',
      'Between 2027 and 2033, millions of trees link long-isolated forests. Migrating species regain safe routes and degraded soils regenerate.',
    ),
    impact: [
      { label: bi('Arbres replantés (millions)', 'Trees replanted (millions)'), value: '12' },
      { label: bi('Espèces ayant retrouvé des routes', 'Species regaining routes'), value: '34' },
    ],
    fiche: [
      { label: bi('Cote', 'Reference'), value: same('FUT-2027-008') },
      { label: bi('Source', 'Source'), value: bi('Fonds écologique communautaire', 'Community ecology fund') },
    ],
    baseIntegrity: 42,
  },
  {
    id: 'fut-2031-grippe',
    year: 2031,
    era: 'future',
    category: 'health',
    title: bi('Vaccin universel contre les grippes saisonnières', 'Universal vaccine against seasonal flu'),
    summary: bi(
      'Une injection annuelle protège contre les souches en circulation, même inconnues la veille.',
      'One annual shot protects against circulating strains, even ones unknown the year before.',
    ),
    story: bi(
      'Grâce à des antigènes conservés, le vaccin réduit fortement les saisons grippales les plus meurtrières. Il s’appuie sur les travaux sur l’ARN messager des années 2020.',
      'Using conserved antigens, the vaccine sharply reduces the deadliest flu seasons. It builds on messenger RNA work from the 2020s.',
    ),
    impact: [{ label: bi('Baisse des hospitalisations (%)', 'Drop in hospitalizations (%)'), value: '60' }],
    fiche: [
      { label: bi('Cote', 'Reference'), value: same('FUT-2031-019') },
      { label: bi('Source', 'Source'), value: bi('Consortium de recherche vaccinale', 'Vaccine research consortium') },
    ],
    baseIntegrity: 31,
  },
  {
    id: 'fut-2034-charte-ia',
    year: 2034,
    era: 'future',
    category: 'tech',
    title: bi('Charte ouverte des assistants IA', 'Open charter for AI assistants'),
    summary: bi(
      'Les assistants publics doivent citer leurs sources et déposer leurs modèles aux archives.',
      'Public assistants must cite their sources and deposit their models in the archives.',
    ),
    story: bi(
      'Adoptée à l’échelle mondiale en 2034, la charte impose la traçabilité des décisions automatisées. Chaque citoyen peut auditer les réponses données en son nom.',
      'Adopted worldwide in 2034, the charter requires traceability of automated decisions. Every citizen can audit the answers given in their name.',
    ),
    impact: [{ label: bi('Pays signataires', 'Signatory countries'), value: '74' }],
    fiche: [
      { label: bi('Cote', 'Reference'), value: same('FUT-2034-042') },
      { label: bi('Source', 'Source'), value: bi('Assemblée numérique de l’ONU', 'UN digital assembly') },
    ],
    baseIntegrity: 49,
  },
  {
    id: 'fut-2038-energie',
    year: 2038,
    era: 'future',
    category: 'society',
    title: bi('Fin de la précarité énergétique urbaine', 'End of urban energy poverty'),
    summary: bi(
      'Chaque logement social relié à un micro-réseau solidaire avec stockage local.',
      'Every social housing unit connected to a shared micro-grid with local storage.',
    ),
    story: bi(
      'Entre 2030 et 2038, les quartiers populaires deviennent des micro-réseaux solidaires. Les factures baissent et les coupures disparaissent des registres municipaux.',
      'Between 2030 and 2038, working-class neighborhoods become shared micro-grids. Bills fall and power cuts disappear from municipal records.',
    ),
    impact: [{ label: bi('Foyers raccordés (millions)', 'Households connected (millions)'), value: '2,3' }],
    fiche: [
      { label: bi('Cote', 'Reference'), value: same('FUT-2038-077') },
      { label: bi('Source', 'Source'), value: bi('Registre des collectivités', 'Local authority register') },
    ],
    baseIntegrity: 38,
  },
  {
    id: 'fut-2041-langues',
    year: 2041,
    era: 'future',
    category: 'society',
    title: bi('Archive sonore des langues en voie de disparition', 'Audio archive of endangered languages'),
    summary: bi(
      'Des milliers d’heures d’enregistrements, partagés par les communautés elles-mêmes.',
      'Thousands of hours of recordings, shared by the communities themselves.',
    ),
    story: bi(
      'Les communautés conservent leurs voix dans un fonds ouvert, consultable hors ligne dans les écoles. Chaque enregistrement est accompagné de son contexte et d’un consentement explicite.',
      'Communities keep their voices in an open archive, available offline in schools. Each recording comes with its context and explicit consent.',
    ),
    impact: [{ label: bi('Langues documentées', 'Languages documented'), value: '640' }],
    fiche: [
      { label: bi('Cote', 'Reference'), value: same('FUT-2041-0392') },
      { label: bi('Clé de transmission', 'Transmission key'), value: same('ORBIT-17') },
      { label: bi('Conservation', 'Storage'), value: bi('Copie hors ligne sur 3 sites', 'Offline copy on 3 sites') },
    ],
    baseIntegrity: 27,
  },
  {
    id: 'fut-2044-soins',
    year: 2044,
    era: 'future',
    category: 'health',
    title: bi('Soutien psychologique accessible à tous', 'Mental health support open to everyone'),
    summary: bi(
      'Un réseau de soins de proximité, gratuit et multilingue, atteint enfin les zones isolées.',
      'A free, multilingual local care network finally reaches isolated areas.',
    ),
    story: bi(
      'Des équipes de proximité, appuyées par des outils numériques encadrés, réduisent les délais de prise en charge. La prévention se déplace dans les écoles et les entreprises.',
      'Local teams, supported by carefully governed digital tools, cut waiting times. Prevention moves into schools and workplaces.',
    ),
    impact: [{ label: bi('Délai moyen de prise en charge (jours)', 'Average wait for care (days)'), value: '3' }],
    fiche: [
      { label: bi('Cote', 'Reference'), value: same('FUT-2044-060') },
      { label: bi('Source', 'Source'), value: bi('Réseau de santé publique', 'Public health network') },
    ],
    baseIntegrity: 35,
  },
]
