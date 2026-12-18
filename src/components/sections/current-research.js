import React, { useEffect, useRef } from 'react';
import { useStaticQuery, graphql } from 'gatsby';
import styled from 'styled-components';
import { srConfig } from '@config';
import sr from '@utils/sr';
import { usePrefersReducedMotion } from '@hooks';

// Research projects, under the venture cards in "What I'm working on"
// (content/research): a plain list with the site's green bullets.
const StyledCurrentResearch = styled.div`
  max-width: 760px;
  margin-top: 80px;

  @media (max-width: 768px) {
    margin-top: 56px;
  }

  .group-title {
    margin: 0 0 24px;
    color: var(--lightest-slate);
    font-size: var(--fz-xxl);
  }

  .projects {
    ${({ theme }) => theme.mixins.fancyList};

    > li {
      margin-bottom: 22px;

      &:last-child {
        margin-bottom: 0;
      }
    }
  }
`;

const StyledProject = styled.li`
  h4 {
    margin: 0 0 4px;
    color: var(--lightest-slate);
    font-size: var(--fz-lg);
    font-weight: 500;
    line-height: 1.35;

    @media (max-width: 480px) {
      font-size: 17px;
    }
  }

  .description {
    color: var(--slate);
    font-size: var(--fz-md);
    line-height: 1.55;

    p {
      margin: 0;
    }

    a {
      ${({ theme }) => theme.mixins.inlineLink};
    }
  }

  .meta {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 14px;
    margin: 8px 0 0;
    padding: 0;
    list-style: none;
    color: var(--light-slate);
    font-family: var(--font-mono);
    font-size: var(--fz-xxs);

    li {
      margin: 0;
      padding: 0;

      &:before {
        content: none;
      }
    }

    .status {
      color: var(--green);
      font-size: var(--fz-xs);
    }
  }
`;

const CurrentResearch = () => {
  const data = useStaticQuery(graphql`
    query {
      research: allMarkdownRemark(
        filter: { fileAbsolutePath: { regex: "/content/research/" } }
        sort: { fields: [frontmatter___date], order: ASC }
      ) {
        edges {
          node {
            frontmatter {
              title
              status
              tech
            }
            html
          }
        }
      }
    }
  `);

  const projects = data.research.edges.map(({ node }) => node);
  const revealContainer = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    sr.reveal(revealContainer.current, srConfig());
  }, []);

  if (projects.length === 0) {
    return null;
  }

  return (
    <StyledCurrentResearch ref={revealContainer}>
      <h3 className="group-title">Research projects</h3>

      <ul className="projects">
        {projects.map(({ frontmatter, html }) => {
          const { title, status, tech } = frontmatter;
          const meta = [...(tech || []), ...(status ? [status] : [])];

          return (
            <StyledProject key={title}>
              <h4>{title}</h4>
              <div className="description" dangerouslySetInnerHTML={{ __html: html }} />
              {meta.length > 0 && (
                <ul className="meta">
                  {meta.map(item => (
                    <li key={item} className={item === status ? 'status' : undefined}>
                      {item}
                    </li>
                  ))}
                </ul>
              )}
            </StyledProject>
          );
        })}
      </ul>
    </StyledCurrentResearch>
  );
};

export default CurrentResearch;
