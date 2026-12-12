import type { SeedYear } from '../seed-types';

/**
 * Technique Sociale 2014 — culture générale (cg).
 * Section id: 18 (TECHNIQUE SOCIALE).
 *
 * Courses in this paper:
 * - Protection de l'enfance
 * - ECM
 * - Doctrine sociale
 * - Histoire du travail
 */
const year: SeedYear = {
  year: 2014,
  items: [
    {
      type: 'cg',
      courses: [
        {
          course: "Protection de l'enfance",
          title: null,
          author: null,
          passage: null,
          questions: [
            {
              question:
                "D'après la convention des droits de l'enfant en vigueur depuis 1989, le droit qui exige aux parents d'offrir des meilleures conditions de développement intégral à leurs enfants est le droit à :",
              options: [
                "l'éducation et à l'instruction primaire.",
                "l'expression.",
                'la famille.',
                'la santé.',
                'la vie.',
              ],
              answer: 4,
              time_limit: 180,
            },
          ],
        },
        {
          course: 'ECM',
          title: null,
          author: null,
          passage: null,
          questions: [
            {
              question: 'L\'objectif primordial des élections démocratiques est :',
              options: [
                "d'animer la vie sociale et de faire respecter les droits et les libertés des citoyens.",
                "d'organiser un pouvoir légal en vue de limiter l'arbitraire.",
                'de choisir les dirigeants et animateurs des institutions politiques.',
                "de contrôler l'exécutif de l'État.",
                'de gérer les ressources et les affaires publiques dans la transparence.',
              ],
              answer: 2,
              time_limit: 180,
            },
            {
              question: 'Le panafricanisme a été initié par :',
              options: [
                'Aimé Césaire.',
                'Julius Nyerere.',
                'Kwame Nkrumah.',
                'Mouhammar Kadhafi.',
                'Sékou Touré.',
              ],
              answer: 2,
              time_limit: 180,
            },
          ],
        },
        {
          course: 'Doctrine sociale',
          title: null,
          author: null,
          passage: null,
          questions: [
            {
              question:
                "Indiquez la doctrine des partisans de la libre entreprise selon laquelle l'État n'a pas à intervenir dans les relations économiques qui existent entre individus, classes ou nations.",
              options: [
                'Capitalisme.',
                'Communisme.',
                'Libéralisme.',
                'Marxisme.',
                'Socialisme.',
              ],
              answer: 2,
              time_limit: 180,
            },
            {
              question:
                'Indiquez l\'auteur du libéralisme français considéré comme un optimiste.',
              options: [
                'Adam Smith.',
                'Malthus.',
                'Ricardo.',
                'Say.',
                'Stuart Mill.',
              ],
              answer: 3,
              time_limit: 180,
            },
          ],
        },
        {
          course: 'Histoire du travail',
          title: null,
          author: null,
          passage: null,
          questions: [
            {
              question:
                "Indiquez le travail agricole ayant caractérisé l'ère de l'outil.",
              options: [
                "L'intervention du pouvoir royal.",
                'La corporation des maîtres.',
                'La loi de chapelier.',
                'La petite propriété.',
                'Le libre travail.',
              ],
              answer: 3,
              time_limit: 180,
            },
            {
              question:
                "L'association de « FRONT de travail » est un mouvement ouvrier qui a existé :",
              options: [
                'en Allemagne.',
                'en Angleterre.',
                'en France.',
                'en R.D.C.',
                'aux U.S.A.',
              ],
              answer: 0,
              time_limit: 180,
            },
            {
              question:
                "Les prestations fournies par les serfs à l'endroit des seigneurs s'appelaient :",
              options: [
                'corvée.',
                'remise.',
                'servage.',
                'taxe.',
                'traite.',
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
