import React, { useEffect, useRef } from 'react';
import { useStaticQuery, graphql } from 'gatsby';
import styled from 'styled-components';
import { srConfig } from '@config';
import sr from '@utils/sr';
import { usePrefersReducedMotion } from '@hooks';
import { Icon } from '@components/icons';
import { startNetBackground } from '@utils/net-background';
import CurrentResearch from './current-research';

const StyledVenturesSection = styled.section`
  .ventures-grid {
    ${({ theme }) => theme.mixins.resetList};
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr));
    gap: 20px;
  }
`;

const StyledVenture = styled.li`
  ${({ theme }) => theme.mixins.boxShadow};
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  padding: 2rem 1.75rem 1.75rem;
  /* Glass: the page's moving background shows through, softly blurred. */
  border: 1px solid rgba(204, 214, 246, 0.08);
  border-radius: var(--border-radius);
  background-color: rgba(17, 34, 64, 0.55);
  -webkit-backdrop-filter: blur(10px) saturate(120%);
  backdrop-filter: blur(10px) saturate(120%);

  /* Without blur support, a more solid card keeps the text readable. */
  @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    background-color: rgba(17, 34, 64, 0.92);
  }
  scroll-margin-top: calc(var(--nav-scroll-height) + 30px);

  @media (max-width: 480px) {
    padding: 1.5rem 1.25rem 1.25rem;
  }

  /* Highlight the card a visitor jumped to (e.g. from the hero button). */
  &:target {
    border-color: var(--green);
  }

  /* The template's project-card hover, where there is a pointer. */
  @media (hover: hover) {
    &:hover {
      transform: translateY(-5px);

      .venture-title {
        color: var(--green);
      }
    }
  }

  /* A moving background inside the card (Duit's network), under its content. */
  .venture-net {
    position: absolute;
    inset: 0;
    z-index: 0;
    pointer-events: none;
  }

  > *:not(.venture-net) {
    position: relative;
    z-index: 1;
  }

  /* Top row, as on the template's project cards: the venture's own logo where
     those show a folder, and its link at the right. */
  .venture-top {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 22px;
  }

  /* A square icon or a wide wordmark, at one height. */
  .venture-logo {
    flex-shrink: 0;
    width: auto;
    height: 36px;
    max-width: 200px;
    border-radius: 8px;
  }

  .venture-overline {
    margin: 0;
    color: var(--green);
    font-family: var(--font-mono);
    font-size: var(--fz-xs);
    font-weight: 400;
  }

  .venture-external {
    margin-left: auto;
    padding: 5px;
    color: var(--light-slate);

    svg {
      width: 20px;
      height: 20px;
    }

    &:focus-visible {
      color: var(--green);
    }
    @media (hover: hover) {
      &:hover {
        color: var(--green);
      }
    }
  }

  .venture-title {
    margin: 0 0 8px;
    color: var(--lightest-slate);
    font-size: clamp(24px, 4vw, 28px);
  }

  .venture-tagline {
    margin: 0 0 20px;
    color: var(--light-slate);
    font-size: var(--fz-lg);
    line-height: 1.4;
  }

  .venture-body {
    color: var(--slate);
    font-size: var(--fz-md);
    line-height: 1.5;

    p {
      margin: 0 0 12px;

      &:last-child {
        margin: 0;
      }
    }
  }

  .venture-tags {
    ${({ theme }) => theme.mixins.resetList};
    display: flex;
    flex-wrap: wrap;
    gap: 6px 16px;
    margin-top: 20px;
    color: var(--light-slate);
    font-family: var(--font-mono);
    font-size: var(--fz-xxs);
  }

  .venture-cta {
    margin-top: auto;
    padding-top: 25px;

    a {
      ${({ theme }) => theme.mixins.smallButton};
    }
  }
`;

const NetBackground = () => {
  const ref = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (!ref.current) {
      return undefined;
    }
    const net = startNetBackground(ref.current, { animate: !prefersReducedMotion });
    return () => net.destroy();
  }, [prefersReducedMotion]);

  return <div className="venture-net" ref={ref} aria-hidden="true" />;
};

const Ventures = () => {
  const data = useStaticQuery(graphql`
    query {
      ventures: allMarkdownRemark(
        filter: { fileAbsolutePath: { regex: "/content/ventures/" } }
        sort: { fields: [frontmatter___date], order: ASC }
      ) {
        edges {
          node {
            frontmatter {
              title
              anchor
              overline
              tagline
              url
              cta
              ctaUrl
              tech
              logo
              background
            }
            html
          }
        }
      }
    }
  `);

  const ventures = data.ventures.edges;

  const revealTitle = useRef(null);
  const revealCards = useRef([]);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    sr.reveal(revealTitle.current, srConfig());
    revealCards.current.forEach((ref, i) => sr.reveal(ref, srConfig(i * 100)));
  }, []);

  return (
    <StyledVenturesSection id="building">
      <h2 className="numbered-heading" ref={revealTitle}>
        What I’m working on
      </h2>

      <ul className="ventures-grid">
        {ventures.map(({ node }, i) => {
          const { frontmatter, html } = node;
          const { title, anchor, overline, tagline, url, cta, ctaUrl, tech, logo, background } = frontmatter;

          return (
            <StyledVenture key={anchor || i} id={anchor} ref={el => (revealCards.current[i] = el)}>
              {background === 'net' && <NetBackground />}
              <div className="venture-top">
                {logo && (
                  <img className="venture-logo" src={logo} alt={`${title} logo`} height="36" loading="lazy" />
                )}
                {overline && <p className="venture-overline">{overline}</p>}
                {url && (
                  <a className="venture-external" href={url} aria-label={`${title} website`}>
                    <Icon name="External" />
                  </a>
                )}
              </div>
              <h3 className="venture-title">{url ? <a href={url}>{title}</a> : title}</h3>
              {tagline && <p className="venture-tagline">{tagline}</p>}

              <div className="venture-body" dangerouslySetInnerHTML={{ __html: html }} />

              {tech && tech.length > 0 && (
                <ul className="venture-tags">
                  {tech.map(item => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}

              {cta && ctaUrl && (
                <div className="venture-cta">
                  <a href={ctaUrl}>{cta}</a>
                </div>
              )}
            </StyledVenture>
          );
        })}
      </ul>

      <CurrentResearch />
    </StyledVenturesSection>
  );
};

export default Ventures;
