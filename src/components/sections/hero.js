import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { CSSTransition, TransitionGroup } from 'react-transition-group';
import styled from 'styled-components';
import { navDelay, loaderDelay } from '@utils';
import { usePrefersReducedMotion, useIntroPhase } from '@hooks';
import { startCellsBackground } from '@utils/cells-background';


const StyledHeroSection = styled.section`
  ${({ theme }) => theme.mixins.flexCenter};
  flex-direction: column;
  align-items: flex-start;
  min-height: 100vh;
  min-height: min(100svh, 900px);
  padding: var(--nav-height) 0 60px;
  position: relative;

  @media (max-height: 700px) and (min-width: 700px), (max-width: 360px) {
    height: auto;
    padding-top: var(--nav-height);
  }

  > div {
    position: relative;
    z-index: 1;
  }

  h1 {
    margin: 0 0 30px 4px;
    color: var(--green);
    font-family: var(--font-mono);
    font-size: clamp(var(--fz-sm), 5vw, var(--fz-md));
    font-weight: 400;

    @media (max-width: 480px) {
      margin: 0 0 20px 2px;
    }
  }

  h3 {
    margin-top: 5px;
    color: var(--slate);
    line-height: 0.9;
  }

  p {
    margin: 20px 0 0;
    max-width: 540px;
  }
`;

// The cells background, fixed behind the whole page. It lives at the end of
// <body>, outside the page content: opening the menu blurs that content, and a
// blur would re-anchor a fixed element to the content's box and stretch it.
const StyledBackground = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
  pointer-events: none;
  overflow: hidden;
`;

const Hero = () => {
  const [isMounted, setIsMounted] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();
  const introPhase = useIntroPhase();
  // Shown as rendered, or animated in after the intro (see useIntroPhase).
  const isStatic = prefersReducedMotion || introPhase === 'static';
  // The element the background draws into, once it is in the page.
  const [backgroundEl, setBackgroundEl] = useState(null);
  const [canPortal, setCanPortal] = useState(false);
  useEffect(() => setCanPortal(true), []);

  // The cells background: animated, or one still frame for reduced motion.
  useEffect(() => {
    if (!backgroundEl) {
      return undefined;
    }
    const background = startCellsBackground(backgroundEl, {
      color1: 0x0a192f,
      color2: 0x112240,
      size: 1.5,
      speed: 2.0,
      animate: !prefersReducedMotion,
    });
    return () => background.destroy();
  }, [backgroundEl, prefersReducedMotion]);

  useEffect(() => {
    if (introPhase !== 'enter' || prefersReducedMotion) {
      return undefined;
    }
    const timeout = setTimeout(() => setIsMounted(true), navDelay);
    return () => clearTimeout(timeout);
  }, [introPhase]);

  const one = <h1>Hi, my name is</h1>;
  const two = <h2 className="big-heading">Ian Lee</h2>;
  const three = <h3 className="big-heading">I develop protein drugs and build AI tools.</h3>;
  const four = (
    <>
      <p>I am a Postdoc in{' '}
        <a href="https://medium.com/@CompXBio/what-is-computational-biology-20edf18611a8">Computational Biology</a>,{' '}
        <a href="https://eship.cornell.edu/life-sciences-technology-innovation-fellowship-cohort-2024-25/">Life Sciences Technology Innovation Fellow</a> (2024),{' '}
        <a href="https://ai.cornell.edu/research/copair/">CoPAIR Fellow</a>,{' '}
        and <a href="https://cvg.cornell.edu/scholars.php">CVG Distinguished Scholar</a> (2024){' '} at Cornell University.
      </p>
    </>
  );

  const items = [one, two, three, four];

  return (
    <StyledHeroSection>
      {canPortal && createPortal(<StyledBackground ref={setBackgroundEl} />, document.body)}
      {isStatic ? (
        <>
          {items.map((item, i) => (
            <div key={i}>{item}</div>
          ))}
        </>
      ) : (
        <TransitionGroup component={null}>
          {isMounted &&
            items.map((item, i) => (
              <CSSTransition key={i} classNames="fadeup" timeout={loaderDelay}>
                <div style={{ transitionDelay: `${i + 1}00ms` }}>{item}</div>
              </CSSTransition>
            ))}
        </TransitionGroup>
      )}
    </StyledHeroSection>
  );
};

export default Hero;
