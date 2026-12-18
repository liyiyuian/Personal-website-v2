/**
 * Implement Gatsby's SSR (Server Side Rendering) APIs in this file.
 *
 * See: https://www.gatsbyjs.org/docs/ssr-apis/
 */

const React = require('react');

// The home page is rendered with its intro loader over the content. Before the
// first paint, this decides whether the intro will play: not for a visitor who
// saw it earlier in this session, nor with reduced motion. Then the loader is
// hidden at once (html.intro-skip), so repeat visits show the page with no flash.
const INTRO_CHECK = `try {
  if (window.sessionStorage.getItem('introSeen') ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('intro-skip');
  }
} catch (e) {}`;

exports.onRenderBody = ({ setHeadComponents }) => {
  setHeadComponents([
    <script key="intro-check" dangerouslySetInnerHTML={{ __html: INTRO_CHECK }} />,
  ]);
};
