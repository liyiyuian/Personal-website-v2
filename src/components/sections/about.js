import React, { useEffect, useRef } from 'react';
import { StaticImage } from 'gatsby-plugin-image';
import styled from 'styled-components';
import { srConfig } from '@config';
import sr from '@utils/sr';
import { usePrefersReducedMotion } from '@hooks';

const StyledAboutSection = styled.section`
  max-width: 900px;

  .inner {
    display: grid;
    grid-template-columns: 3fr 2fr;
    grid-gap: 50px;

    /* On phones and small tablets the photo comes first, then the text. */
    @media (max-width: 768px) {
      display: flex;
      flex-direction: column;
    }
  }
`;
const StyledText = styled.div``;
const StyledPic = styled.div`
  position: relative;
  max-width: 300px;

  @media (max-width: 768px) {
    order: -1;
    margin: 0 auto 44px;
    width: 70%;
  }
  @media (max-width: 480px) {
    width: 56%;
  }

  .wrapper {
    ${({ theme }) => theme.mixins.boxShadow};
    display: block;
    position: relative;
    width: 100%;
    border-radius: var(--border-radius);
    background-color: var(--green);

    /* Hover only where there is a pointer: on touch it sticks after a tap. */
    @media (hover: hover) {
      &:hover {
        outline: 0;
        transform: translate(-4px, -4px);

        &:after {
          transform: translate(8px, 8px);
        }

        .img {
          filter: none;
          mix-blend-mode: normal;
        }
      }
    }

    .img {
      position: relative;
      border-radius: var(--border-radius);
      // mix-blend-mode: multiply;
      // filter: grayscale(100%) contrast(1);
      transition: var(--transition);
    }

    &:before,
    &:after {
      content: '';
      display: block;
      position: absolute;
      width: 100%;
      height: 100%;
      border-radius: var(--border-radius);
      transition: var(--transition);
    }

    &:before {
      top: 0;
      left: 0;
      background-color: var(--navy);
      mix-blend-mode: screen;
    }

    &:after {
      border: 2px solid var(--green);
      top: 14px;
      left: 14px;
      z-index: -1;
    }
  }
`;

// The flag of Taiwan, drawn here: the emoji shows as the letters "TW" on
// systems without flag emoji (Windows, most Linux desktops).
const SUN_RAYS = Array.from({ length: 24 }, (_, i) => {
  const radius = i % 2 === 0 ? 30 : 16;
  const angle = (Math.PI / 12) * i - Math.PI / 2;
  return `${(60 + radius * Math.cos(angle)).toFixed(2)},${(40 + radius * Math.sin(angle)).toFixed(2)}`;
}).join(' ');

const StyledFlag = styled.svg`
  display: inline-block;
  width: 1.35em;
  height: 0.9em;
  margin-left: 0.15em;
  border-radius: 2px;
  vertical-align: -0.05em;
`;

const TaiwanFlag = () => (
  <StyledFlag viewBox="0 0 240 160" role="img" aria-label="flag of Taiwan">
    <rect width="240" height="160" fill="#fe0000" />
    <rect width="120" height="80" fill="#000095" />
    <polygon points={SUN_RAYS} fill="#fff" />
    <circle cx="60" cy="40" r="17" fill="#000095" />
    <circle cx="60" cy="40" r="15" fill="#fff" />
  </StyledFlag>
);

const About = () => {
  const revealContainer = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    sr.reveal(revealContainer.current, srConfig());
  }, []);

  return (
    <StyledAboutSection id="about" ref={revealContainer}>
      <h2 className="numbered-heading">About Me</h2>

      <div className="inner">
        <StyledText>
          <div>
            <p>
              Hi, I'm Ian (Hokkien: Lí I̍k-uán; Mandarin: Yi-Yuan Lee), proudly born and raised in Taiwan <TaiwanFlag />.
            </p>
            <p>
              I'm a Postdoctoral Associate with Professor{' '}
              <a href="https://www.britolab.org/">Ilana Brito</a> at Cornell University, where I
              earned my Ph.D. in{' '}
              <a href="https://cals.cornell.edu/computational-biology">Computational Biology</a>. I
              build AI-driven systems and agentic systems for biological discovery, including
              structure prediction and protein language models in discovering commensal-host
              protein interactions, Perturb-seq and metagenomics data analysis.
            </p>
            <p>
              Previously, I worked with Professor{' '}<a href='https://mohimanilab.cbd.cmu.edu/'>Hosein Mohimani</a> at Carnegie Mellon University, where I built{' '}
              <a href='https://www.nature.com/articles/s41467-023-39905-4'>HypoRiPPAtlas</a> (<i>Nature Communications, 2023</i>), a computational platform for discovering bioactive natural products.
            </p>
            <p>
              Now I'm translating this PPI research into protein therapeutics at{' '}
              <a href="#evoris">Evoris Therapeutics</a>, and on the side I built{' '}
              <a href="#duit">Duit</a> to help researchers keep up with new publications.
            </p>
          </div>
        </StyledText>

        <StyledPic>
          <div className="wrapper">
            <StaticImage
              className="img"
              src="../../images/profile.jpg"
              width={300}
              quality={80}
              sizes="(max-width: 768px) 70vw, 300px"
              formats={['AUTO', 'WEBP', 'AVIF']}
              alt="Headshot"
            />
          </div>
        </StyledPic>
      </div>
    </StyledAboutSection>
  );
};

export default About;
