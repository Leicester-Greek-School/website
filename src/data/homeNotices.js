import christmasCarollers from '../assets/images/seasonal/christmas-carollers.webp';
import christmasLogo from '../assets/images/seasonal/christmas-logo.webp';

// Give each notice its own id. Use the Leicester UTC offset for each boundary
// (+00:00 in winter, +01:00 in summer). Omit startsAt to begin on publication.
export const homeNotices = [
  {
    id: 'christmas-2026',
    endsAt: '2027-01-10T00:00:00+00:00',
    greeting: 'Merry Christmas and Happy New Year!',
    artwork: christmasCarollers,
    artworkPosition: 'center 75%',
    logo: christmasLogo,
    effect: 'snow',
    dates: [
      { label: 'Last class of 2026', date: '2026-12-19' },
      { label: 'First class of 2027', date: '2027-01-09' }
    ]
  }
];
