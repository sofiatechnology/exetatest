import type { SeedYear } from '../seed-types';

/**
 * Langues 2016 — EXETAT language paper(s).
 * Each `items[]` entry is one exam paper (separate items row).
 *
 * Paper 1 — Code M39 Q12 S2 H2 (women in Britain + parasitisme social)
 *
 * maps to:
 * items (category=la, year=2016, is_all_sections=true)
 *   └─ courses (name, title, passage, author)
 *        └─ question (question, time_limit)
 *             └─ responses (question, option_text, is_correct)
 */
const year: SeedYear = {
  year: 2016,
  items: [
    // Paper 1 — Code M39 Q12 S2 H2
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
              time_limit: 180,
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
              time_limit: 180,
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
              time_limit: 180,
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
              time_limit: 180,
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
              time_limit: 180,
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
              time_limit: 180,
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
              time_limit: 180,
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
              time_limit: 180,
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
              time_limit: 180,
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
              time_limit: 180,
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
              time_limit: 180,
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
              time_limit: 180,
            },
          ],
        },
      ],
    },
  ],
};

export default year;
