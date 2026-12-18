import { createContext, useContext } from 'react';

// How the home page's entrance plays. The page is rendered on the server, so it
// starts 'static' everywhere, and the first render in the browser matches it.
//  'static'   shown as is, with no entrance: the server render, repeat visits
//             in a session, reduced motion, and every page but home
//  'waiting'  the intro loader is playing; entrance elements wait, hidden under it
//  'enter'    the loader has finished; entrance elements animate in
export const IntroContext = createContext('static');

const useIntroPhase = () => useContext(IntroContext);

export default useIntroPhase;
