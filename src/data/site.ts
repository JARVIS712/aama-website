// Site-wide settings. Items marked TODO are placeholders waiting on AAMA.

export const site = {
  name: 'AAMA',
  legalName: 'Aadhi Media Agency',
  tagline: 'A group of companies across media, education, technology and public life.',
  description:
    'AAMA is a Sri Lankan group of companies in media, education, technology and public life: Paperly, AAMA News, AAMA Politics, AADS and Janakan Talks.',
  url: 'https://aama.lk',
  // TODO: confirm the public contact address.
  email: 'hello@aama.lk',
  // Matches the verified Google Business Profile.
  office: ['361, 3 Jaffna-Point Pedro Road', 'Achchuveli 40000', 'Sri Lanka'],
  phone: '072 127 1999',
  phoneIntl: '+94721271999',
  politicsUrl: 'https://politics.aama.lk',
  paperlyUrl: 'https://paperly.academy',
  aadsUrl: 'https://aads.lk',
};

export const nav = [
  { label: 'Companies', href: '#group' },
  { label: 'Who we serve', href: '#people' },
  { label: 'Digital Services', href: '#services' },
  { label: 'How we work', href: '#how' },
  { label: 'Politics', href: site.politicsUrl },
];
