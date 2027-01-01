// Site-wide settings. Items marked TODO are placeholders waiting on AAMA.

export const site = {
  name: 'AAMA',
  legalName: 'Aadhi Media Agency',
  tagline: 'A group of companies across media, education, technology and public life.',
  description:
    'AAMA is a Sri Lankan group of companies in media, education, technology and public life: Paperly, AAMA News, AAMA Politics, AADS and Janakan Talks.',
  url: 'https://aama.lk',
  email: 'hello@aama.lk',
  // Matches the verified Google Business Profile.
  office: ['361, 3 Jaffna-Point Pedro Road', 'Atchuvely 40000', 'Sri Lanka'],
  phone: '072 127 1999',
  phoneIntl: '+94721271999',
  newsUrl: 'https://aama.news',
  politicsUrl: 'https://politics.aama.lk',
  paperlyUrl: 'https://paperly.academy',
  aadsUrl: 'https://aads.lk',
  socialLinks: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/company/aamalk' },
    { label: 'Instagram', href: 'https://www.instagram.com/aadhimediaagency' },
    { label: 'Facebook', href: 'https://www.facebook.com/share/1Cc5Ys7Pfp/?mibextid=wwXIfr' },
  ],
};

export const nav = [
  { label: 'Companies', href: '/#group' },
  { label: 'Who we serve', href: '/#people' },
  { label: 'Digital Services', href: '/#services' },
  { label: 'About', href: '/about/' },
  { label: 'News', href: site.newsUrl },
  { label: 'Politics', href: site.politicsUrl },
];
