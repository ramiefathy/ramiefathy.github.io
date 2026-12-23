import React, { useRef, useState } from 'react';
import rawPosts from '../../../data/blog.json';
import { art, Kicker, Icon, Out, Tags, Filter, SearchBox, Empty, matches } from './Shared.jsx';

const posts = [...rawPosts].sort((a, b) => b.date.localeCompare(a.date));
const outlets = [...new Set(posts.map((p) => p.tags[1]))];
const formatDate = (d) =>
  new Date(d + 'T00:00:00Z').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });

export default function Writing() {
  const [query, search] = useState('');
  const [source, filter] = useState('');
  const searchRef = useRef(null);
  const essay = posts[0];
  const visible = posts.filter(
    (p) => (!source || p.tags[1] === source) && matches(query, p.title, p.summary, p.tags, p.date),
  );
  const reset = () => {
    search('');
    filter('');
    requestAnimationFrame(() => searchRef.current?.focus());
  };

  return (
    <div className="wrap library">
      <div className="page-head">
        <div>
          <Kicker>Essays &amp; media</Kicker>
          <h1>Writing</h1>
        </div>
      </div>
      <Out className="essay" href={essay.href}>
        <div>
          <span className="label">Featured essay · {essay.tags[1]}</span>
          <h2>{essay.title}</h2>
          <p>{essay.summary}</p>
          <span className="text-link">
            Read essay <Icon name="external" size={17} />
          </span>
        </div>
        <img src={art.writing} alt="" />
      </Out>
      <div className="section-heading writing-tools">
        <h2>Archive</h2>
        <div className="tools">
          <SearchBox inputRef={searchRef} value={query} onChange={search} placeholder="Search writing" />
          <Filter
            label="Publication"
            value={source}
            onChange={filter}
            options={[['', 'All outlets'], ...outlets.map((s) => [s, s])]}
          />
        </div>
      </div>
      <div className="results">
        <p role="status">
          {visible.length} of {posts.length} pieces
        </p>
        {(query || source) && (
          <button type="button" onClick={reset}>
            Clear filters <Icon name="close" size={15} />
          </button>
        )}
      </div>
      {visible.map((p) => (
        <Out href={p.href} key={p.href} className="entry article">
          <div>
            <span className="label">{p.tags[1]}</span>
            <time dateTime={p.date}>{formatDate(p.date)}</time>
          </div>
          <div>
            <h3>{p.title}</h3>
            <p>{p.summary}</p>
            <Tags items={p.tags.filter((t, i) => i !== 1)} />
          </div>
          <Icon name="external" />
        </Out>
      ))}
      {visible.length === 0 && <Empty what="pieces" reset={reset} />}
    </div>
  );
}
