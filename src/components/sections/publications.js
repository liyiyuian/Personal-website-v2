import React, { useEffect, useRef, useState } from 'react';
import { useStaticQuery, graphql } from 'gatsby';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { srConfig, socialMedia } from '@config';
import sr from '@utils/sr';
import { usePrefersReducedMotion } from '@hooks';

// Name variants to highlight in author lists.
const MY_NAME = /(Yi-Yuan Lee|Y\.-Y\. Lee|Ian Lee)/;

// Citation counts change: update these with the month they were read.
const SCHOLAR = { citations: 465, hIndex: 7, date: '2026' };

// A pair of quotation marks, the usual sign for citations.
const IconCite = () => (
  <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true">
    <path d="M3 9.5a3.5 3.5 0 1 1 7 0c0 4.6-2.4 7.9-6.3 9.3l-.8-1.5c2.3-1 3.7-2.7 4-4.6A3.5 3.5 0 0 1 3 9.5z" />
    <path d="M13 9.5a3.5 3.5 0 1 1 7 0c0 4.6-2.4 7.9-6.3 9.3l-.8-1.5c2.3-1 3.7-2.7 4-4.6A3.5 3.5 0 0 1 13 9.5z" />
  </svg>
);

// Papers shown in each list before "Show more"; the rest and the patents follow it.
const SHOWN_FIRST = 2;

// The h-index plot in miniature: papers as bars sorted by citations, and the
// diagonal that meets them at h. There is no standard h-index logo.
const IconHIndex = () => (
  <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true">
    <g fill="currentColor">
      <rect x="2" y="3" width="4" height="19" rx="0.5" />
      <rect x="7.5" y="7" width="4" height="15" rx="0.5" />
      <rect x="13" y="12" width="4" height="10" rx="0.5" />
      <rect x="18.5" y="16" width="4" height="6" rx="0.5" />
    </g>
    <path d="M1 23 L23 1" stroke="currentColor" strokeWidth="1.6" opacity="0.65" />
  </svg>
);

const highlightMe = authors =>
  authors.split(MY_NAME).map((part, i) => (MY_NAME.test(part) ? <strong key={i}>{part}</strong> : part));

const StyledPublicationsSection = styled.section`
  padding-top: 0;

  .pubs-header {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 2px 12px;
  }

  .group-title {
    margin: 0;
    color: var(--lightest-slate);
    font-size: var(--fz-xxl);
  }

  /* Small, quiet text beside the heading, on its baseline. */
  .scholar {
    display: inline-flex;
    align-items: baseline;
    gap: 10px;
    color: var(--slate);
    opacity: 0.8;
    font-family: var(--font-mono);
    font-size: var(--fz-xxs);
    line-height: 1;

    span {
      display: inline-flex;
      align-items: baseline;
      gap: 4px;
    }

    svg {
      width: 10px;
      height: 10px;
    }

    @media (hover: hover) {
      &:hover {
        color: var(--green);
      }
    }
  }

  .subgroup-title {
    margin: 36px 0 4px;
    color: var(--green);
    font-family: var(--font-mono);
    font-size: var(--fz-sm);
    font-weight: 400;
  }

  .entry-list {
    ${({ theme }) => theme.mixins.resetList};
  }

  .entry {
    display: grid;
    grid-template-columns: 56px 1fr;
    gap: 0 20px;
    padding: 18px 0;
    border-bottom: 1px solid var(--lightest-navy);

    &:last-child {
      border-bottom: 0;
    }

    /* On phones the year keeps a narrow column instead of a row of its own. */
    @media (max-width: 600px) {
      grid-template-columns: 38px 1fr;
      gap: 0 12px;
      padding: 16px 0;
    }
  }

  .entry-year {
    padding-top: 4px;
    color: var(--green);
    font-family: var(--font-mono);
    font-size: var(--fz-xs);
  }

  .entry-title {
    margin: 0 0 6px;
    color: var(--lightest-slate);
    font-size: var(--fz-lg);
    font-weight: 500;
    line-height: 1.35;

    @media (max-width: 480px) {
      font-size: 17px;
    }

    a {
      display: inline;

      &:after {
        content: ' ↗';
        color: var(--green);
        font-size: 0.8em;
        opacity: 0.6;
      }
    }
  }

  .entry-meta {
    margin: 0;
    color: var(--slate);
    font-size: var(--fz-sm);
    line-height: 1.5;

    .status {
      color: var(--green);
      font-family: var(--font-mono);
      font-size: var(--fz-xs);
    }

    .journal {
      color: var(--light-slate);
      font-style: italic;
    }

    /* A thin rule between the parts of the line, in place of a dot. */
    span + span:before {
      content: '';
      display: inline-block;
      width: 1px;
      height: 0.85em;
      margin: 0 10px;
      background-color: var(--lightest-navy);
      vertical-align: -1px;
    }

    strong {
      color: var(--lightest-slate);
      font-weight: 600;
      white-space: nowrap;
    }
  }

  /* Under each list, in line with the titles. */
  .more-button {
    ${({ theme }) => theme.mixins.smallButton};
    margin: 14px 0 0 76px;

    @media (max-width: 600px) {
      margin-left: 50px;
    }
  }
`;

const Entry = ({ node }) => {
  const { title, external, journal, year, authors, status } = node.frontmatter;

  return (
    <li className="entry">
      <span className="entry-year">{year}</span>
      <div>
        <h4 className="entry-title">{external ? <a href={external}>{title}</a> : title}</h4>
        <p className="entry-meta">
          {status && <span className="status">{status}</span>}
          {journal && <span className="journal">{journal}</span>}
          {authors && <span className="authors">{highlightMe(authors)}</span>}
        </p>
      </div>
    </li>
  );
};

Entry.propTypes = {
  node: PropTypes.object.isRequired,
};

const Publications = () => {
  const data = useStaticQuery(graphql`
    query {
      entries: allMarkdownRemark(
        filter: {
          fileAbsolutePath: { regex: "/content/projects/" }
          frontmatter: { showInProjects: { ne: false } }
        }
        sort: { fields: [frontmatter___date], order: DESC }
      ) {
        edges {
          node {
            frontmatter {
              title
              external
              journal
              year
              authors
              status
              tag
            }
            html
          }
        }
      }
    }
  `);

  const entries = data.entries.edges.map(({ node }) => node);
  const publications = entries.filter(node => node.frontmatter.tag === 'publication');
  const patents = entries.filter(node => node.frontmatter.tag === 'patent');
  const scholar = socialMedia.find(({ name }) => name === 'Scholar');

  // Each list opens on its own.
  const [expanded, setExpanded] = useState({});
  const toggle = title => setExpanded(open => ({ ...open, [title]: !open[title] }));

  const groups = [
    { title: 'Manuscripts under review', items: publications.filter(node => node.frontmatter.status) },
    { title: 'Peer-reviewed', items: publications.filter(node => !node.frontmatter.status) },
    { title: 'Patent applications', items: patents },
  ];

  const revealContainer = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    sr.reveal(revealContainer.current, srConfig());
  }, []);

  return (
    <StyledPublicationsSection id="publications" ref={revealContainer}>
      <div className="pubs-header">
        <h3 className="group-title">Publications</h3>
        {scholar && (
          <a
            className="scholar"
            href={scholar.url}
            aria-label={`${SCHOLAR.citations} citations, h-index ${SCHOLAR.hIndex}, on Google Scholar, ${SCHOLAR.date}`}>
            <span>
              <IconCite />
              {`${SCHOLAR.citations},`}
            </span>
            <span title="h-index">
              <IconHIndex />
              {SCHOLAR.hIndex}
            </span>
            <span>({SCHOLAR.date})</span>
          </a>
        )}
      </div>

      {groups.map(({ title, items }) => {
        if (items.length === 0) {
          return null;
        }
        const isOpen = !!expanded[title];
        const shown = isOpen ? items : items.slice(0, SHOWN_FIRST);

        return (
          <div key={title}>
            <h4 className="subgroup-title">{title}</h4>
            <ol className="entry-list">
              {shown.map(node => (
                <Entry key={node.frontmatter.title} node={node} />
              ))}
            </ol>
            {items.length > SHOWN_FIRST && (
              <button className="more-button" aria-expanded={isOpen} onClick={() => toggle(title)}>
                {isOpen ? 'Show less' : 'Show more'}
              </button>
            )}
          </div>
        );
      })}
    </StyledPublicationsSection>
  );
};

export default Publications;
