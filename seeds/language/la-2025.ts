import type { SeedYear } from '../seed-types';

/**
 * Langues 2025 — multiple papers for the same year.
 * Each `items[]` entry is one exam paper (separate items row).
 *
 * Paper 1 — general / rainbow + restitution des œuvres d'art
 * Paper 2 — Code M43 Q10 S2 H2 (THE CRANKSHAFT + eau en Afrique)
 * Paper 3 — Code M39 Q12 S2 H3 (youth counselor + agriculture africaine)
 * Paper 4 — Code M42 Q05 S2 H2 (extinction / seas + dérèglement climatique)
 * Paper 5 — Code M39 Q12 S2 H2 (women in Britain + parasitisme social)
 * Paper 6 — Code M38 Q10 S4 H2 (Madame C.J. Walker + site maraîcher N'Djili)
 *
 * maps to:
 * items (category=la, year=2025, is_all_sections=true)
 *   └─ courses (name, title, passage, author)
 *        └─ question (question, time_limit)
 *             └─ responses (question, option_text, is_correct)
 */
const year: SeedYear = {
  year: 2025,
  items: [
    // Paper 1 — Anglais (rainbow) + Français (œuvres d'art / Ngoma Binda)
    {
      type: 'la',
      courses: [
        {
          course: 'Anglais',
          title: null,
          author: null,
          passage:
            'The rainbow is a beautiful thing to see. But it was not the beauty of the rainbow which struck Africans, but the strangeness of the rainbow. Africans believe that the rainbow is an enemy, because it is the rainbow that stops rain. They say that its colours are the glow of a destroying fire.\n\nSomebody said once: "If it settles on the trees, it will burn all the leaves". Some tribes associated the rainbow with ant-heaps because they supposed that the rainbow lived in those ant-heaps.\n\nAnyone, who sees it, runs away as fast as he can: "If he sees you he will kill you". Other tribes say that the rainbow is an animal as big as a jackal, with a bushy tail.\n\nOthers say it is like a many-coloured snake – some Zulu believe that it is a sheep, or lives with a sheep – the Kikuyu say it is a "wicked animal", which lives in the water, comes out at night, eats goats and cattle, and even people.\n\nThe Bagandas are perhaps exceptional in their conception of the rainbow, which they call Musoke; he is the patron of fishermen. "It is wrong" they say, to point at the rainbow, because anyone who does so will find that his finger becomes stiff.',
          questions: [
            {
              question:
                'Other tribes think that the rainbow is an animal with a bushy-tail because… Select the right phrase to complete this sentence.',
              options: [
                'its colours are the glow of a destroying fire.',
                'it is as big as a jackal.',
                'it stops the rain.',
                'its beauty struck Africans.',
                'it lives in ant-heaps.',
              ],
              answer: 1,
            },
            {
              question:
                'According to the text, the rainbow is associated with an animal as big as a jackal. This idea is expressed in the … paragraph.',
              options: ['third.', 'last.', 'fifth.', 'fourth.', 'second.'],
              answer: 0,
            },
            {
              question: 'The verb to make haste means to …',
              options: ['run.', 'start.', 'cause to go.', 'allow.', 'hurry.'],
              answer: 4,
            },
            {
              question:
                "Add the right expression to complete the following sentence. They don't say that its colours are glow of a destroying fire, … they?",
              options: ['did', 'does', 'do', "don't", "didn't"],
              answer: 2,
            },
            {
              question:
                'Indicate the right item(s) to complete the following sentence. The rainbow is the patron of fishermen. This conception is of …',
              options: [
                'the Baganda.',
                'Some tribes of Africa.',
                'The Kikuyu.',
                'Other African tribes.',
                'Some Zulu.',
              ],
              answer: 0,
            },
            {
              question:
                'Insert the appropriate collective noun. A… of sailors in a ship.',
              options: ['crowd', 'crew', 'staff', 'congregation', 'gang'],
              answer: 1,
            },
            {
              question:
                'Complete the following sentence with the correct item. In the evening … the sun is low, the valley is full of strange shadows.',
              options: ['whenever', 'unless', 'whether', 'when', 'if'],
              answer: 3,
            },
            {
              question:
                'Indicate the correct item to complete this sentence. A person who did not receive much schooling is…',
              options: [
                'poorly-educated.',
                'good-looking.',
                'well-read.',
                'old-fashioned.',
                'closed-minded.',
              ],
              answer: 0,
            },
            {
              question:
                "Indicate the right answer. You mustn't fight at school. Mustn't expresses:",
              options: [
                'necessity.',
                'obligation.',
                'permission.',
                'prohibition.',
                'ability.',
              ],
              answer: 3,
            },
          ],
        },
        {
          course: 'Français',
          title: null,
          author: 'Prof. Elie P. NGOMA BINDA, Congo – Afrique n°535, 2019',
          passage:
            "Faut-il oui ou non, restituer à l'Afrique ses œuvres d'art pillées par le colonisateur ? L'art est un bien culturel, économique. Et il est de l'œuvre d'art comme il en est de tous les autres biens, matériels ou spirituels : elle a un propriétaire. Même si, du fait de sa beauté, elle est admirée, enviée et désirée par tous les amoureux de l'art, son producteur est et reste son propriétaire, à moins que l'œuvre ait été produite sous commande d'une autre personne, ou encore, à moins que le producteur de l'œuvre l'ait vendue ou cédée à autrui, volontairement et en toute connaissance de cause. Œuvre d'intelligence résultant d'un travail de grand effort, l'objet d'art appartient et doit appartenir, de toute évidence, à son producteur…\n\nDes milliers d'œuvres d'art ont été volées aux peuples africains par les colonisateurs. Une telle réalité est insupportable, ni humainement ni moralement, en tant qu'elle est, de toute évidence, ni plus ni moins, un crime d'humanité d'ordre culturel et économique. Elle est, en fait, une spoliation culturelle génocidaire comme volonté d'effacement, dans la conscience du colonisé, de tout sentiment d'avoir produit de l'art digne d'admiration ; comme, au-delà du pillage lucratif d'ordre économique, volonté de destruction complète chez les autres du sentiment de posséder une histoire, une richesse culturelle digne et honorable, en tant qu'elle est chargée de sens spirituel et de philosophie de vie stabilisatrice des mœurs et des sociétés humaines.\n\nOn reprochera sans doute une certaine virulence injuste dans les mots « vol » et « pillage » utilisés dans ce débat. Mais la discussion centrée sur la qualité de l'acte posé – en emportant les biens culturels africains vers les pays occidentaux – me semble futile. Il doit être clair pour tous que tout bien qu'on n'aura pas acquis suivant les procédures humainement acceptables et régulièrement appliquées dans les échanges volontaires est tout à fait illégitime et inacceptable. N'en déplaise à la honte que cela implique, un tel acte est bel et bien de la rapine, du pillage, ou encore du vol qualifié. Il est un acte moralement et humainement répréhensible, et punissable selon les prescrits de toute société se voulant civilisée. Les conventions internationales ont dû stipuler que les biens d'autrui « innocents et inoffensifs » (églises, musées, monuments, hôpitaux, etc.) doivent être protégés du vandalisme et de tout pillage.\n\nCes œuvres emportées font la fierté des villes, et la prospérité de ces pays receleurs. Si ces objets d'arts matériels et spirituels ont été volés, et en une qualité aussi importante, c'est parce que les « voleurs » avaient bel et bien la pleine conscience de la valeur de ces biens, une valeur aussi bien artistique qu'économique. La très grande qualité de ces œuvres emportées impose de considérer le fait non comme un simple vol mais plutôt comme un pillage systématique des richesses d'autrui, des biens de valeur de ces peuples pourtant considérés, par ces mêmes pillards, comme sauvages, primitifs, non civilisés et incapables de créer un quelconque bien de valeur…",
          questions: [
            {
              question:
                "Indiquez l'objectif réel poursuivi par l'auteur dans ce texte.",
              options: [
                "Dénoncer la fierté que font ces œuvres d'art dans les villes des pillards.",
                'Fustiger le bénéfice que tirent les receleurs des biens volés en Afrique.',
                'Montrer que les voleurs avaient pleine conscience de leur acte.',
                "Confirmer que le recel résulte d'un pillage systématique.",
                "Chanter la gloire et la valeur des œuvres d'art africain.",
              ],
              answer: 2,
            },
            {
              question:
                "Après lecture minutieuse, relevez ce que l'Africain peut proposer pour entrer dans ses droits.",
              options: [
                'La révolte.',
                "L'humiliation.",
                'La négociation.',
                'La prise de conscience.',
                "L'abandon.",
              ],
              answer: 3,
            },
            {
              question:
                "Démontrez par un argument du texte qu'il se dégage derrière ce vol ou pillage des arts africains une action totalement préméditée.",
              options: [
                "Embellir les villes de l'Europe occidentale",
                'Rechercher des avantages économiques.',
                'Encourager et promouvoir les artistes africains.',
                "Subvenir aux attentes des producteurs des œuvres d'art.",
                'Financer les meilleurs artistes africains.',
              ],
              answer: 1,
            },
            {
              question:
                "Indiquez l'élément déclencheur du pillage des œuvres d'art africain par le colonisateur.",
              options: [
                "Les pays receleurs non bénéficiaires des objets d'art africains.",
                'Les voleurs avaient bel et bien conscience de la valeur de ces œuvres.',
                "L'objet d'art doit appartenir, de toute évidence, à son propriétaire.",
                "L'intérêt et les visées lucratives des occidentaux pour les œuvres africaines.",
                'La recherche des procédures humainement acceptables par les Africains.',
              ],
              answer: 1,
            },
            {
              question: 'Indiquez le titre qui convient le mieux à ce texte.',
              options: [
                "Œuvres d'art spoliées pour le bien des Occidentaux.",
                "Afrique spoliée de ses œuvres d'art traditionnelles.",
                "Payement des ouvres volées à l'Afrique traditionnelle par la colonisation.",
                "Retour des œuvres d'art africain volées pendant la colonisation.",
                "Apologie de la colonisation sur le pillage des œuvres d'art.",
              ],
              answer: 3,
            },
            {
              question: 'Ce texte peut être classé parmi les œuvres qui :',
              options: [
                'présentent un plaidoyer de la colonisation.',
                "découvrent le plan international contre l'Afrique.",
                'incitent à la revendication et à la réparation.',
                'plaident pour les méfaits coloniaux et que justice soit faite.',
                'encouragent la passivité africaine devant le colonisateur.',
              ],
              answer: 2,
            },
            {
              question:
                'Dans le texte, découvrez un mot qui signifie : « Personne qui domine un autre avec violence »',
              options: [
                'Producteur.',
                'Spoliateur.',
                'Receleur.',
                'Philosophe.',
                'Colonisateur.',
              ],
              answer: 4,
            },
            {
              question: 'Identifiez la phrase qui introduit une ellipse.',
              options: [
                'Jean a fait une hémorragie de sang très grave.',
                "Ce que je craignais, c'est qu'elle revienne vers moi.",
                'Quand venez-vous ? La semaine prochaine.',
                "Ah ! qu'il est bon, le Seigneur Dieu.",
                "Je m'en fiche de ton amour. Va t-en.",
              ],
              answer: 2,
            },
            {
              question:
                "Indiquez le verbe qui exprime la pensée contenue dans l'expression « Passer l'éponge ».",
              options: [
                'Se réjouir.',
                'Corrompe.',
                "S'irriter.",
                'Pardonner.',
                'Echanger.',
              ],
              answer: 3,
            },
            {
              question:
                "Découvrez en français, l'expression qui désigne la perte de l'ouïe chez l'homme.",
              options: [
                'Agueusie.',
                'Anosmie.',
                'Surdité.',
                'Anesthésie.',
                'Cécité.',
              ],
              answer: 2,
            },
            {
              question:
                "L'écrivain congolais qui a produit l'œuvre littéraire : « L'Écart » se nomme :",
              options: [
                'Antoine Roger Bolamba.',
                'Paul Lomami Tshibamba.',
                'Zamenga Batukezanga.',
                'Vumbi Yoka Mudimbe.',
                'Ngaal Mbwil-A-Mpaang.',
              ],
              answer: 3,
            },
          ],
        },
      ],
    },

    // Paper 2 — Code M43 Q10 S2 H2
    // Anglais: THE CRANKSHAFT | Français: eau en Afrique (Adrien LENTIAMPA SHENGE)
    {
      type: 'la',
      courses: [
        {
          course: 'Anglais',
          title: 'THE CRANKSHAFT',
          author: null,
          passage:
            'The Crankshaft is mainly used to transmit mechanical energy between connecting rods and the wheel. Besides, it allows;\n\nto put the engine in motion with the use of a starter or a handle which is adapted to the extremity or the end.\nto command the whole auxiliary mechanisms like: distribution, oil-pump, fan, dynamo or alternator; bring oil under pressure to the different heads of the connecting-rods\n\nThe Crankshaft works on Timing. gear on which it takes support with the help of journals and connecting-rods; knowing that a connecting rod communicates a movement.',
          questions: [
            {
              question:
                'The Crankshaft is mainly, in order to produce energy, used to command some mechanisms like the:',
              options: [
                'alternator.',
                'fan.',
                'timing gear.',
                'pressure.',
                'starter.',
              ],
              answer: 0,
            },
            {
              question:
                'Instead of the starter, the tool which is able to communicate movement is the:',
              options: [
                'handle.',
                'oil-pump.',
                'connecting rod.',
                'seat.',
                'wheel.',
              ],
              answer: 0,
            },
            {
              question:
                'Fill in the blank space with the correct preposition to have a complete and meaningful sentence. Look at our bus coming, now let us take our bags and get … it.',
              options: ['down', 'on', 'off', 'from', 'up.'],
              answer: 1,
            },
          ],
        },
        {
          course: 'Français',
          title: null,
          author: 'Adrien LENTIAMPA SHENGE',
          passage:
            "… L'Afrique reste la région où la question du manque d'eau courante se pose avec acuité : « de grands secteurs de la population n'y ont pas accès à une eau potable sûre » alors qu'il s'agit d'une denrée « indispensable pour la vie humaine » sans compter son importance pour la production d'aliments et pour l'environnement. L'on peut ainsi dire que la question de l'eau résume, à elle seule, le drame écologique que dénonce l'Encyclique : l'eau touche à la fois, à la vie de l'homme, à sa santé, à son alimentation, à sa sécurité, sans oublier qu'elle participe au soutien des écosystèmes terrestres et aquatiques.\n\nMais la question de l'eau a aussi des implications sociopolitiques. En effet, sa rareté et la sécheresse subséquente sont à la base de plusieurs mouvements migratoires, avec tous les problèmes subjacents. C'est justement sous cet angle que Habdou Raman invite à lire la problématique migratoire autour du bassin du lac Tchad, avec la cohorte des conflits qu'elle n'a cessé de provoquer depuis des décennies. Car « du point de vue des Etats riverains, le lac Tchad est perçu depuis longtemps comme un lieu sensible, espace d'expression potentiel de velléités expansionnistes des voisins ». C'est la preuve que l'eau peut carrément devenir un enjeu politique majeur, et sa maîtrise, ainsi que son partage, de potentielles sources de conflits.",
          questions: [
            {
              question: 'Identifiez le titre qui convient à cet extrait :',
              options: [
                "L'identité des dommages écologiques en Afrique.",
                'Les dettes écologiques des pays de l\'Afrique du Nord.',
                "L'Afrique et les catastrophes écologiques liées à la question de l'eau.",
                "L'Afrique doit devenir un acteur écologique.",
                'La gestion des eaux potables en Afrique noire.',
              ],
              answer: 2,
            },
            {
              question:
                'Indiquez la proposition qui reprend ce que l\'eau ne peut apporter selon ce texte.',
              options: [
                "Causer l'immortalité des humains.",
                'Provoquer des mouvements migratoires.',
                'Réguler les écosystèmes.',
                'Entraîner la sécheresse par sa rareté.',
                "S'associer à la terre pour donner à manger.",
              ],
              answer: 0,
            },
            {
              question:
                "Indiquez le synonyme du mot souligné dans la phrase « L'Afrique reste la région où la question du manque d'eau courante se pose avec acuité. »",
              options: [
                'Epuisement.',
                'Urgence.',
                'détour.',
                'Intensité.',
                'Illusion.',
              ],
              answer: 3,
            },
            {
              question:
                'Le mot souligné dans la phrase « Mais, la question de l\'eau a aussi des implications sociopolitiques. » a pour nature :',
              options: [
                'adverbe.',
                'conjonction.',
                'pronom indéfini.',
                'préposition.',
                'adjectif indéfini.',
              ],
              answer: 1,
            },
            {
              question:
                'La proposition soulignée dans la phrase « Les plantes qui ne sont pas arrosées dépérissent très vite. » est un complément :',
              options: [
                'déterminatif.',
                'circonstanciel de temps.',
                "d'objet direct.",
                "d'agent.",
                'circonstanciel de but.',
              ],
              answer: 0,
            },
            {
              question:
                'Découvrez la fonction du mot souligné dans la proposition « Papa demeure silencieux. »',
              options: [
                "Complément d'objet direct.",
                "Complément de l'adjectif.",
                'Epithète.',
                "Complément d'objet indirect.",
                'Attribut du sujet.',
              ],
              answer: 4,
            },
            {
              question:
                'Dans la proposition « Il a remis le moteur en marche. », le verbe souligné est conjugué au (à l\') :',
              options: [
                'subjonctif.',
                'infinitif.',
                'participe.',
                'impératif.',
                'indicatif.',
              ],
              answer: 4,
            },
          ],
        },
      ],
    },

    // Paper 3 — Code M39 Q12 S2 H3
    // Anglais: youth counselor | Français: agriculture africaine (Michel Hailu)
    {
      type: 'la',
      courses: [
        {
          course: 'Anglais',
          title: null,
          author: null,
          passage:
            'Joseph is counselor at a youth rehabilitation center. Most of the teenagers he meets have had troubled pasts – drug abuse, violence, or abandonment. This role is to rebuild trust and help them find a path to a better future.\n\nHe uses group discussions, individual counseling, and creative workshops to reach them. Some are silent at first, closed off by fear and shame. But with time, Joseph sees change. A boy who never spoke begins to draw. A girl who used to run away stays for a poetry session.\n\nJoseph believes that everyone has potential, no matter how dark their past. His patience and empathy are his tools. In this quiet and fragile work, success is not measured by numbers, but by every young life that finds meaning again.\n\nHe reminds his colleagues that healing takes time, and that social support is most powerful when it is constant and sincere.',
          questions: [
            {
              question:
                'According to the reading passage, most of the teenagers felt to…',
              options: [
                'stop drug abuse.',
                'stop violence.',
                'get abandonment.',
                'rebuild trust and help find future path.',
                'have had troubled pasts.',
              ],
              answer: 4,
            },
            {
              question:
                "In his creative workshops, Joseph implement fluency in teenagers' behavior through:",
              options: [
                'group discussions.',
                'individual counseling.',
                'poetry session.',
                'creative workshops.',
                'silent way.',
              ],
              answer: 2,
            },
            {
              question: 'Joseph reminds teenagers that … are most powerful.',
              options: [
                'quiet and fragile work.',
                'success and failure.',
                'patience and empathy.',
                'healing and social support.',
                'constancy and sincerity.',
              ],
              answer: 3,
            },
            {
              question:
                'I can speak French now. Can in the below sentence expresses:',
              options: [
                'discontinued past habit.',
                'permission.',
                'capability.',
                'obligation.',
                'probability.',
              ],
              answer: 2,
            },
          ],
        },
        {
          course: 'Français',
          title: null,
          author: 'Michel Hailu',
          passage:
            "Après des années de pessimisme quant à la capacité de l'Afrique à nourrir sa population, le rapport sur le statut de l'agriculture africaine en 2016 décèle de nombreux signaux indiquant que le continent est en train de franchir un cap.\n\nCe rapport met en avant une série d'éléments montrant le passage de nombreux pays d'une agriculture de subsistance à une agriculture plus commerciale et productive avec de plus en plus d'emplois occupés en dehors des exploitations. La productivité augmente de manière constante depuis 2005 dans beaucoup de pays.\n\nLe nombre d'exploitations de moyenne et grande échelle croît rapidement et ouvre la voie à une approche plus commerciale de l'agriculture. L'agroindustrie et les secteurs connexes sont en plein essor. Ce sont là les bases d'une transformation agricole très prometteuse pour l'avenir.\n\nMais les difficultés restent nombreuses et plusieurs pays sont à la traîne en termes de performances agricoles. Contrairement à l'idée selon laquelle l'Afrique posséderait d'abondantes terres arables, des études récentes indiquent que les terres fertiles disponibles et l'expansion agricole sont considérablement moindres que ce que l'on a pu penser. La population africaine augmente à un rythme soutenu et quadruplera pour atteindre quatre milliards d'habitants d'ici 2100.\n\nPlus de 10 % des jeunes de moins de 15 ans du monde en développement vivront alors en Afrique. Et si les populations urbaines augmentent rapidement dans le monde, l'Afrique est le seul continent où les populations rurales se développent également.",
          questions: [
            {
              question:
                "Identifiez l'idée développée par l'auteur dans cet extrait.",
              options: [
                "L'abondante des terres arables en Afrique.",
                'La population africaine et le commerce.',
                'La croissance de la production agricole.',
                'Les réformes dans le domaine du commerce.',
                "Le commerce et l'industrialisation en Afrique.",
              ],
              answer: 2,
            },
            {
              question: 'Indiquez le titre qui convient à cet extrait.',
              options: [
                "Rendre l'agriculture et le secteur agroalimentaire plus attractifs.",
                'Grave confusion entre terres arables et terres fertiles.',
                "Les Africains face à la dégradation de l'écosystème.",
                "L'agriculture est l'ennemi de l'écosystème.",
                'Les méthodes de protection des terres arables.',
              ],
              answer: 0,
            },
            {
              question: "Indiquez le constat fait par l'auteur dans ce texte.",
              options: [
                'La fertilité légendaire des terres de l\'Afrique.',
                'Les terres fertiles ne présentent pas de grandes superficies comme on le croit.',
                "La pratique de l'agriculture expansive.",
                "L'institution de l'agriculture comme priorité des priorités.",
                "L'agriculture seule voie pour résorber le chômage.",
              ],
              answer: 1,
            },
            {
              question:
                'Dans la phrase : « Le rapport sur le statut […] décèle de nombreux signaux indiquant, que le continent est en train de franchir un cap. », le verbe souligné est conjugué à l\'(au) :',
              options: [
                'infinitif présent.',
                'conditionnel présent.',
                'indicatif passé composé.',
                'participe présent.',
                'indicatif imparfait.',
              ],
              answer: 3,
            },
            {
              question:
                "Dans la phrase « Contrairement à l'idée selon laquelle l'Afrique posséderait d'abondantes terres arables. », identifiez la nature du mot souligné.",
              options: [
                'Adjectif numéral ordinal.',
                'adjectif numéral cardinal.',
                'adverbe de manière.',
                'Conjonction de subordination.',
                'Adjectif qualificatif.',
              ],
              answer: 2,
            },
            {
              question:
                'Dans la proposition « Mon oncle lui a offert une poule à l\'occasion de son anniversaire. », le mot souligné a pour fonction :',
              options: [
                'épithète.',
                'complément circonstanciel de temps.',
                "attribut du complément d'objet direct.",
                "complément d'objet direct.",
                'attribut du sujet.',
              ],
              answer: 3,
            },
            {
              question:
                'Dans la phrase « Le boubou qui est une tenue traditionnelle, fut choisi pour la soirée de noces. », la proposition soulignée est un complément :',
              options: [
                'explicatif.',
                "d'agent.",
                "d'objet indirect.",
                'du comparatif.',
                'du présentatif.',
              ],
              answer: 0,
            },
            {
              question:
                'Indiquez la proposition dans laquelle « Tout » est adjectif qualificatif.',
              options: [
                "Tout raisonnables qu'ils sont, ils ont tout mal jugé.",
                'Plusieurs parties font un tout.',
                'Ils ont veillé toute la nuit.',
                'Tous les enfants aiment la télévision.',
                'Tout vient de Dieu.',
              ],
              answer: 2,
            },
          ],
        },
      ],
    },

    // Paper 4 — Code M42 Q05 S2 H2
    // Anglais: extinction / seas | Français: dérèglement climatique (Germain KAMBALE MAKWERA)
    {
      type: 'la',
      courses: [
        {
          course: 'Anglais',
          title: 'TEXT',
          author: null,
          passage:
            "Every hour, two or three kinds of animals, plants or insects die out forever. If nothing is done about it, one million species that are alive today will have become extinct twenty years from now.\n\nThe seas are in danger. They are being filled with poison: Industrial and nuclear waste, chemical fertilizers and pesticides, sewage. The Mediterranean is already nearly dead; the North sea is following. If nothing is done about it, one day soon nothing will be able to live in the seas.\n\nThe tropical rain forests, which are the home of half the earth's livings (including many rare animals and plants), are being destroyed. If nothing is done about it, they will have nearly disappeared in twenty years. The effect on the world's climate – and on our agriculture, wood, food supplies and medicine – will be disastrous. Fortunately, the World Wide Fund is created to save those living beings.",
          questions: [
            {
              question:
                'The real danger of extinction of living beings in the seas is caused by the:',
              options: [
                'disappearance of the Mediterranean sea.',
                'creation of International world wide fund.',
                'great damage of the tropical rain forests.',
                'quantity of poison which is being poured in the seas.',
                'use of agriculture, wood, food supplies, medicines.',
              ],
              answer: 3,
            },
            {
              question:
                'Fill in the blank space with the correct auxiliary. Father obliges his son, Matondo, to stay home until they return from the morning ceremony. He says: "Matondo, you … stay home until we come back."',
              options: ['must', 'may', 'would', 'could', 'will'],
              answer: 0,
            },
          ],
        },
        {
          course: 'Français',
          title: null,
          author: 'Germain KAMBALE MAKWERA',
          passage:
            "Le dérèglement climatique n'épargne personne aujourd'hui. Ici et là, on observe une intensification des catastrophes climatiques, notamment des chaleurs extrêmes provoquant la sécheresse, des inondations dévastatrices avec leurs conséquences dramatiques sur le rendement agricole à la base de la malnutrition, des conflits, des déplacements internes de population, des migrations directes ou indirectes, etc.\n\nDeux types de catastrophes sont observables. Certaines catastrophes sont imprévisibles et irréversibles. D'autres catastrophes proviennent du mal que l'homme inflige à la nature, à cause de son obsession pour la croissance économique.",
          questions: [
            {
              question: 'Indiquez le titre qui convient le mieux à ce texte.',
              options: [
                'Les catastrophes climatiques.',
                'Les inondations dévastatrices.',
                'Les migrations directes ou indirectes.',
                'Le dérèglement climatique.',
                "L'intensification des catastrophes climatiques.",
              ],
              answer: 3,
            },
            {
              question:
                "Identifiez la conséquence du dérèglement climatique liée à l'eau.",
              options: [
                'Les chaleurs extrêmes.',
                'Les inondations dévastatrices.',
                'Les sécheresses.',
                "L'intervention effrénée de l'homme sur la nature.",
                'Les migrations directes et indirectes.',
              ],
              answer: 1,
            },
            {
              question:
                'Identifiez la nature du mot souligné dans la proposition : "Je me faisais appeler DJANGO". Me est un pronom :',
              options: [
                'démonstratif.',
                'possessif.',
                'personnel.',
                'relatif.',
                'indéfini.',
              ],
              answer: 2,
            },
          ],
        },
      ],
    },

    // Paper 5 — Code M39 Q12 S2 H2 (2016 edition content, seeded under year 2025)
    // Anglais: women in Britain | Français: parasitisme social
    {
      type: 'la',
      courses: [
        {
          course: 'Anglais',
          title: null,
          author: null,
          passage:
            'Since 1900 there have been great changes in women\'s position in Britain. In 1900, for example, women spent almost all of their adult lives in having and taking care of children. This would go on until she was 55 if she was lucky enough to live that long. Then she might have 12 years of life left. The average amount of time spent then in being pregnant and looking after infants under a year old was at least 15 years. By 1951 this had dropped to an average of only four years.\n\nIn 1900 women had no right to vote. They could not even own property in marriage. The husband was the breadwinner and "lord and master". Women got the right to vote after the first world war. Other rights followed more slowly. Today women are still not really equal in all respects.',
          questions: [
            {
              question:
                'Indicate the association (III) which correctly matches the words (I) with their meanings (II).\n\nI\tII\n1. pregnant\ta. just, honest behavior, according to law\n2. average\tb. one ruling others, title of a nobleman\n3. right\tc. fighting between nations\n4. lord\td. middle value of a set of numbers\n5. master\te. one who employs another, the head of a house\n\tf. in the state before childbirth\n\nIII.',
              options: [
                '5a, 4d, 3c, 2f, 1b.',
                '5b, 4c, 3a, 2d, 1c.',
                '5e, 4b, 3a, 2d, 1f.',
                '5e, 4a, 3b, 2c, 1f.',
                '5b, 4c, 3a, 2d, 1c.',
              ],
              answer: 2,
            },
            {
              question: "The first paragraph on the text deals with women's:",
              options: [
                'concern to obtain equal wages.',
                'domestic duties.',
                'obtainment of some of their rights.',
                'struggle for equal rights.',
                'struggle to obtain voting rights.',
              ],
              answer: 1,
            },
            {
              question:
                '"They could not even own property in marriage" means:',
              options: [
                'human female could possess worth things.',
                'men and women could bring food in their families.',
                'nothing special could belong to women.',
                'only man could feed his family.',
                "women's contribution to live was significant.",
              ],
              answer: 2,
            },
            {
              question:
                'Please, add…x to this word and…u to the following one. The correct words to complete this sentence are:',
              options: [
                'the – the',
                'the – a',
                'an – the',
                'an – a',
                'a – an',
              ],
              answer: 3,
            },
          ],
        },
        {
          course: 'Français',
          title: null,
          author: null,
          passage:
            "Des conceptions et des mentalités sont nées et elles sont exprimées dans les rapports interpersonnels et dans les comportements journaliers des membres d'un même groupe familial ou clanique. Le mode de vie actuel plonge inextricablement ses racines dans la nuit de la complexe histoire millénaire de nos peuples. En effet, dans nos sociétés traditionnelles, la précarité des conditions de vie, les techniques rudimentaires de production et de conservation, le caractère périssable des produits vivriers ainsi que d'incessantes guerres fratricides ou intertribales, laissent de nombreux groupes familiaux dans la famine, la détresse et l'insécurité.\n\nLes initiatives individuelles n'avaient pas beaucoup d'attrait parce que socialement vouées à l'échec. Le nivellement des niveaux de vie était alors une conséquence fatale de ce système socio-économique quand on sait dans quelle atmosphère religieuse baignaient les âmes. Les perfidies du système colonial n'ont fait qu'alourdir le spectre cosmogonique déjà fort brumeux en développant l'esprit d'aliénation culturelle, de dépendance et de mendicité.\n\nLa construction d'une nation et le développement d'un peuple supposent des personnes conscientes, animées d'un esprit patriotique, compétentes, équilibrées et engagées. Ce que nous venons d'effleurer remet à l'esprit le danger que courent nos sociétés : la conduite des parasites est plus que nocive. Une société où le parasitisme est un mode de vie développé et justifié laisse voir une population ignorante, rongée par la paresse et la misère spirituelle.",
          questions: [
            {
              question: 'Le troisième paragraphe contient comme thème le :',
              options: [
                'capitalisme.',
                'nationalisme.',
                'parasitisme.',
                'socialisme.',
                'traditionalisme.',
              ],
              answer: 2,
            },
            {
              question:
                'La phrase : « Une société où le parasitisme est un mode de vie développé et justifié laisse voir une population ignorante… » est une proposition :',
              options: [
                'elliptique.',
                'indépendante.',
                'principale.',
                'subordonnée conjonctive.',
                'subordonnée relative.',
              ],
              answer: 4,
            },
            {
              question:
                'La société traditionnelle est composée des personnes qui :',
              options: [
                'cherchent un modèle à suivre.',
                'croient aux forces surnaturelles.',
                'sont équilibrées et engagées.',
                'sont irresponsables et parasites.',
                "vivent de l'imitation servile.",
              ],
              answer: 1,
            },
            {
              question: 'Selon le texte, une nation moderne est basée sur :',
              options: [
                "l'encadrement des enfants.",
                "l'esprit patriotique et conscient.",
                "l'individualisme et l'égoïsme.",
                'la mendicité et la corruption.',
                'les liens interpersonnels et claniques.',
              ],
              answer: 1,
            },
            {
              question:
                'Dans la phrase : « Le mode de vie actuel plonge inextricablement ses racines dans la nuit de la complexe histoire millénaire de nos peuples. », le terme souligné signifie :',
              options: [
                'une attache.',
                'une action.',
                'une espèce.',
                'un contrat.',
                'une nature.',
              ],
              answer: 0,
            },
            {
              question:
                "L'auteur de la pièce théâtrale « Pas de feu pour les antilopes » est :",
              options: [
                'François Kawata Ashem Tem.',
                'Mukala Kadima Nzuji.',
                'Norbert Mikanza Mobyem.',
                'Pius Ngandu Nkashama.',
                'Zamenga Batukezanga.',
              ],
              answer: 2,
            },
            {
              question:
                'Indiquez la proposition où le mot indéfini « quelque » est mal accordé.',
              options: [
                'A quelque temps de là, la cloche va sonner.',
                'Il lui restait quelques travaux à examiner.',
                "Il y eut quelques minutes de silence que personne n'osa parler.",
                "J'ai fait connaissance avec Anne il y a quelque jour.",
                'Quelque soit sa bravoure, il a raté le bus.',
              ],
              answer: 3,
            },
            {
              question:
                'Dans la phrase : « Il regardait voluptueusement ce beau vin, digne qu\'on le savourât dans les règles. », la proposition soulignée est un subordonné complément :',
              options: [
                "d'adjectif.",
                "d'agent.",
                "d'attribut.",
                'de nom.',
                'de pronom.',
              ],
              answer: 0,
            },
          ],
        },
      ],
    },

    // Paper 6 — Code M38 Q10 S4 H2
    // Anglais: Madame C.J. Walker + commercial letter | Français: site maraîcher N'Djili
    {
      type: 'la',
      courses: [
        {
          course: 'Anglais',
          title: null,
          author: null,
          passage:
            'Madame C. J. Walker was the first American woman to earn a million dollars. There were American women millionaires before her time. But they had inherited their wealth either from their husbands or from their families. She was the first woman to earn her fortune by setting up her own business and proving that women could be financially independent of men. She realized that her hair was falling out.\n\nAt the time, few hair-care products were available for black women. For years Walker tried every hair-care product available. But nothing worked. Once she had a dream. A black man told her what to mix up for her hair. Some of the remedy was grown in Africa. She sent for it, mixed it and put it on her scalp. Next, her friends remarked that she had a full and healthy head of hair. She gave some mixture to them. It worked on them, too. So she decided to sell it.\n\nAt last she married C.J. Walker, a newspaper man who knew a lot about selling by mail order. With his help, she began to advertise her product, first in black newspapers across the state, and later in black newspapers nationwide to make more money.\n\nBut soon her marriage was in trouble. She was convinced that her hair preparations would fill a long felt want. So she embarked in business for herself. Her business was so well that she was able to stop doing laundry for living and devote all her time to her hair-care company.\n\nLetter\n\nMatadi Flour Milling Ltd\n75, Route de Matadi Street\nP.O Box 112\nMATADI\nApril 25th, 2025\n\nMarsavco Ltd\n16, Kasa Vubu Street\nP.O Box 104\nKIN I\nKINSHASA – GOMBE\n\nDear sirs,\n\nWe have carefully tested the Monganga plus samples submitted on April 20th and are pleased to inform you that they have impressed us favorably.\n\nWe have therefore decided to place a trial, for which we enclose our order form n° 546. We shall be grateful for immediate despatch.\n\nYours faithfully\nGeorge Miller\nSales Manager',
          questions: [
            {
              question: 'The third paragraph deals with…',
              options: [
                "Women's advertisements.",
                "Walker's active and private life.",
                "Walker's private life.",
                'Hair mixture products.',
                'American millionaires.',
              ],
              answer: 1,
            },
            {
              question:
                'Put in the suitable verb in this sentence. Madame Walker … more money from advertisements.',
              options: [
                'ruled.',
                'advertised.',
                'earned.',
                'proved.',
                'inherited.',
              ],
              answer: 2,
            },
            {
              question:
                "Complete the following sentence with the appropriate meaningful ending. Since that man's daughter got married. She gave up…",
              options: [
                'financially independent of men.',
                'black news paper nationwide.',
                'successful business women.',
                'laundry tasks for her living.',
                'full and healthy head of hair.',
              ],
              answer: 3,
            },
            {
              question:
                'Select the suitable answer. Matadi Flour-Milling ltd is the …',
              options: [
                'supplier.',
                'cashier.',
                'carrier',
                'customer.',
                'retailer.',
              ],
              answer: 3,
            },
            {
              question:
                'Close this sentence with the suitable word. The above letter replies to a (an) …',
              options: [
                'order execution.',
                'order.',
                'payment.',
                'complaint.',
                'offer.',
              ],
              answer: 4,
            },
          ],
        },
        {
          course: 'Français',
          title: null,
          author: 'In Congo – Afrique, numéro 589, Novembre 2024',
          passage:
            "Le site maraîcher de N'Djili est fragilisé par le poids de contraintes naturelles et environnementales. Parmi celles-ci, nous pouvons citer les aléas climatiques, la faiblesse des approvisionnements en intrants, l'insécurité foncière et le manque d'accès à la terre, de l'indisponibilité des ressources hydriques, du faible encadrement technique, responsable de la dégénérescence des semences et les maladies des cultures, ainsi que les incertitudes de la commercialisation.\n\nIl y a lieu de noter que les aléas climatiques sont surtout dus à la concentration et à l'intensité des pluies, et cela a des incidences à la fois sur la production et sur la commercialisation des légumes. Les maraîchères déclarent que les pluies provoquent des inondations et sont responsables des cas d'ensablement, du jaunissement des cultures et rendent les routes inaccessibles. Il nous revient de constater, à la suite de cette révélation, qu'en saison pluvieuse, la culture des légumes varie en fonction des conditions climatiques : si les pluies sont violentes, abondantes et longues, l'intervalle entre deux traitements sera réduit et les fréquences élevées.\n\nÀ part les aléas climatiques, les actrices du site de N'Djili pâtissent d'un faible approvisionnement en intrants, d'un encadrement technique insuffisant et de maladies des cultures ainsi que des attaques des cultures par les insectes. Elles réalisent que, dans la ville de Kinshasa, il n'y a pas de structure privée spécialisée dans l'approvisionnement en intrants tels que les semences améliorées, les engrais, les pesticides et le petit matériel agricole.",
          questions: [
            {
              question:
                'Indiquez la formule appropriée pour clôturer une lettre commerciale adressée à une entreprise partenaire.',
              options: [
                'Vivement à nos prochaines retrouvailles.',
                'Au plaisir de nous revoir, chaleureusement vôtre.',
                'Recevez Mme, Mr, mes salutations distinguées.',
                'Cordiales et sincères remerciements.',
                'Avec toute notre affection et notre amitié.',
              ],
              answer: 2,
            },
            {
              question:
                "Identifiez le terme qui désigne une demande formelle d'informations dans le cadre d'une relation commerciale.",
              options: [
                'Une réquisition.',
                'Un relevé.',
                'Une référence.',
                'Une proposition.',
                'Un bulletin de livraison.',
              ],
              answer: 0,
            },
            {
              question:
                "Identifiez l'effet direct des aléas climatiques sur les cultures dans le site maraîcher.",
              options: [
                "Ils diminuent l'accès à des intrants.",
                'Ils favorisent la diversification des cultures.',
                "Ils augmentent le nombre d'acheteurs qualifiés.",
                'Ils occasionnent la chute de prix sur le marché local.',
                'La production des maraîchers devient irrégulière.',
              ],
              answer: 4,
            },
            {
              question:
                "Trouvez le principal problème auquel est confronté le site maraîcher de N'Djili.",
              options: [
                "Le manque de main-d'œuvre qualifié.",
                'Le site est affecté par de fortes variations climatiques.',
                'Le système de commercialisation est peu attractif.',
                'Les terres arables sont en nombre limité.',
                "L'eau est gaspillée à cause du mauvais aménagement.",
              ],
              answer: 1,
            },
            {
              question:
                'Dans la phrase « Cela est aussi le cas pour les pesticides et les engrais qui brûlent les cultures. », indiquez la nature du groupe de mots soulignés.',
              options: [
                'Proposition subordonnée conjonctive coordonnée',
                'Proposition indépendante.',
                'Proposition subordonnée relative.',
                'Proposition indépendante coordonnée.',
                'Proposition principale.',
              ],
              answer: 2,
            },
          ],
        },
      ],
    },
  ],
};

export default year;
