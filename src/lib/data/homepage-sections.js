const homepageSections = {
  profilePanels: {
    panels: [
      {
        id: 'resume',
        title: 'RESUME',
        content: [
          {
            heading: 'Data Experience',
            items: [
              {
                label: 'Reuters:',
                text: ' Data Journalism Intern',
                meta: 'June 2026 to December 2026 | New York, NY',
              },
              {
                label: 'Associated Press:',
                text: ' Elections Automated Web Scraper',
                meta: 'Oct. 2025 to September 2026 | Remote',
              },
              {
                label: 'Brown University Library:',
                text: ' GIS and Data Associate',
                meta: 'Sept. 2022 to May 2023 | Providence, RI',
              },
            ],
          },
          {
            heading: 'Local News Experience',
            items: [
              {
                label: 'The Advocate:',
                text: ' Reporting Fellow',
                meta: 'Jan. 2026 to June 2026 | New York, NY',
              },
              {
                label: 'WNYC:',
                text: ' Audio Production Intern',
                meta: 'Jan. 2026 to June 2026 | New York, NY',
              },
              {
                label: 'West Virginia Public Broadcasting:',
                text: ' Statehouse and Regional Reporter',
                meta: 'Jan. 2024 to Aug. 2025 | Charleston and Shepherdstown, West Virginia',
              },
              {
                label: 'Times West Virginian:',
                text: ' General Assignment Reporter',
                meta: 'July to Dec. 2023 | Fairmont, West Virginia',
              },
            ],
          },
          {
            heading: 'Undergraduate Experience',
            items: [
              {
                label: 'The Brown Daily Herald:',
                text: ' Senior Editor',
                meta: 'Dec. 2021 to Dec. 2022 | Providence, Rhode Island',
              },
              {
                label: 'Washington Blade:',
                text: ' Editorial Fellow',
                meta: 'May to Sept. 2022 | Rehoboth Beach, Delaware',
              },
            ],
          },
        ],
      },
      {
        id: 'skills',
        title: 'SKILLS',
        content: [
          {
            items: [
              {
                label: 'Data:',
                text: ' Python, pandas, Excel. HTML, CSS, JavaScript, Svelte. Datawrapper, Flourish, GIS. Web scraping.',
              },
              {
                label: 'Audio and Visual:',
                text: ' ProTools, Adobe Audition, Photoshop, Adobe Premiere, Lightroom.',
              },
              {
                label: 'Language:',
                text: ' Fluent in Spanish. Intermediate ability in Korean and American Sign Language.',
              },
            ],
          },
        ],
      },
      {
        id: 'awards',
        title: 'AWARDS',
        content: [
          {
            items: [
              {
                label: 'Lorana Sullivan Scholarship',
                meta: 'Craig Newmark School of Journalism · 2025-2026',
              },
              {
                label: 'Best Light Feature, Second Place',
                meta: 'Virginia AP Broadcasters · March 2026',
              },
              {
                label: 'Best Multi-Platform Story, Second Place',
                meta: 'Virginia AP Broadcasters · March 2026',
              },
              {
                label: 'Best Spot News, Second Place',
                meta: 'Virginia AP Broadcasters · March 2026',
              },
              {
                label: 'Excellence in Multimedia, First Place',
                meta: 'Public Media Journalists Association · June 2025',
              },
              {
                label: 'Best MMJ/One-Person Band Reporter, Second Place',
                meta: 'Virginia AP Broadcasters · April 2025',
              },
              {
                label: 'Best Spot News, First Place',
                meta: 'Virginia AP Broadcasters · April 2025',
              },
              {
                label: 'Best Coverage of Breaking News, Second Place',
                meta: 'West Virginia Press Association · August 2024',
              },
            ],
          },
        ],
      },
    ],
  },

  clipsScaffold: {
    heading: "I've reported on...",
    spotlight: {
      label: 'Spotlight',
      items: [],
    },
    proudStories: {
      label: "Stories I'm proud of",
      shuffleLabel: 'Shuffle stories',
    },
    proudPhotos: {
      label: "Photos I'm proud of",
      shuffleLabel: 'Shuffle photos',
      items: [
        {
          headline: 'Stonewall protest',
          date: 'Feb. 12, 2026',
          image: '/photos/stonewall.avif',
          imageAlt:
            'A protester raises a fist and a sign outside Stonewall Inn.',
        },
        {
          headline: 'AIDS Walk New York',
          date: 'May 19, 2026',
          image: '/photos/aidswalk.avif',
          imageAlt: 'Participants move through a city street during AIDS Walk.',
        },
        {
          headline: 'Palantir die-in protest',
          date: 'March 23, 2026',
          image: '/photos/palantir.avif',
          imageAlt:
            "Protesters lay in a street for a 'die-in' demonstration.",
        },
        {
          headline: 'Community food access',
          date: 'April 7, 2025',
          image: '/photos/foodbank.jpg',
          imageAlt: 'Volunteers sort shelves at a food bank.',
        },
        {
          headline: 'Tree risks in Marine Park',
          date: 'May 17, 2026',
          image: '/photos/powerline.jpeg',
          imageAlt: 'Power lines cut through a tree.',
        },
        {
          headline: 'Wedding officiant paperwork',
          date: 'December 17, 2025',
          image: '/photos/certificates.jpg',
          imageAlt: 'Marriage officiant certificates on a table.',
        },
        {
          headline: 'Street-level community reporting',
          date: 'March 13, 2026',
          image: '/photos/familyremoval.png',
          imageAlt: 'A city council press conference.',
        },
        {
          headline: 'Middleway community concerns',
          date: 'December 10, 2024',
          image: '/photos/middleway.jpg',
          imageAlt:
            'A woman stands in a village street holding a black-and-white photo of what the street used to look like.',
        },
      ],
    },
  },

  footerNote: '© 2026 Jack Walker',
};

export default homepageSections;
