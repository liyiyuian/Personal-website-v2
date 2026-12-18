module.exports = {
  email: 'yl759@cornell.edu',

  socialMedia: [
    {
      name: 'Scholar',
      url: 'https://scholar.google.com/citations?user=FOfYj_kAAAAJ&hl=en',
    },
    {
      name: 'GitHub',
      url: 'https://github.com/liyiyuian',
    },
    {
      name: 'Linkedin',
      url: 'https://www.linkedin.com/in/liyiyuian',
    },
    {
      name: 'Medium',
      url: 'https://medium.com/@CompXBio',
    },
  ],

  navLinks: [
    {
      name: 'About',
      url: '/#about',
    },
    {
      name: 'Building',
      url: '/#building',
    },
    {
      name: 'Publications',
      url: '/#research',
    },
    {
      name: 'Contact',
      url: '/#contact',
    },
  ],

  colors: {
    green: '#64ffda',
    navy: '#0a192f',
    darkNavy: '#020c1b',
  },

  srConfig: (delay = 0, viewFactor = 0.05) => ({
    origin: 'bottom',
    distance: '16px',
    duration: 350,
    delay,
    rotate: { x: 0, y: 0, z: 0 },
    opacity: 0,
    scale: 1,
    easing: 'cubic-bezier(0.215, 0.61, 0.355, 1)',
    mobile: true,
    reset: false,
    useDelay: 'always',
    viewFactor,
    viewOffset: { top: 0, right: 0, bottom: 0, left: 0 },
  }),
};
