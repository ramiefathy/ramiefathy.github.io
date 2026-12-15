import React, { useEffect, useMemo, useState } from 'react';
import type { MindMapDataset, MindMapNode } from './types';
import { ViewSwitcher, type MindMapViewId } from './views/ViewSwitcher';
import { AtlasView } from './views/AtlasView';
import { DiagramsView } from './views/DiagramsView';
import { CompareView } from './views/CompareView';

// Re-exports for back-compat with existing consumers (do NOT remove until all
// imports of these helpers from MindMapApp have been migrated to AtlasView).
export { buildInitialCollapsed, buildBreadcrumbPath, markdownToHtml } from './views/AtlasView';

interface MindMapAppProps {
  dataset: MindMapDataset;
}

const MindMapApp: React.FC<MindMapAppProps> = ({ dataset }) => {
  const counts = useMemo(() => ({
    diagrams: dataset.manifest.diagrams?.length ?? 0,
    comparisons: dataset.manifest.comparisons?.length ?? 0,
    atlas: dataset.manifest.diagramOnly ? 0 : dataset.manifest.tabs.length,
  }), [dataset]);

  // Default to Diagrams when at least one is authored, else fall back to Atlas.
  const initialView: MindMapViewId = counts.diagrams > 0 ? 'diagrams' : 'atlas';
  const [view, setView] = useState<MindMapViewId>(initialView);

  // Astro renders the default view on the server. Once hydrated, route a
  // copied node URL to Atlas, including links opened from another view.
  useEffect(() => {
    if (!counts.atlas) return;
    const openLinkedNode = () => {
      const [first, second] = window.location.hash.slice(1).split(':');
      const nodeId = second || first;
      if (!nodeId) return;
      const contains = (node: MindMapNode): boolean =>
        node.id === nodeId || !!node.children?.some(contains);
      if (Object.values(dataset.tabs).some(contains)) setView('atlas');
    };
    openLinkedNode();
    window.addEventListener('hashchange', openLinkedNode);
    return () => window.removeEventListener('hashchange', openLinkedNode);
  }, [counts.atlas, dataset]);

  const changeView = (next: MindMapViewId) => {
    if (view === 'atlas' && next !== 'atlas' && window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setView(next);
  };

  return (
    <div className="mindmap-shell">
      <ViewSwitcher value={view} onChange={changeView} counts={counts} />
      {view === 'diagrams' && <DiagramsView dataset={dataset} />}
      {view === 'compare'  && <CompareView dataset={dataset} />}
      {view === 'atlas'    && <AtlasView dataset={dataset} />}
    </div>
  );
};

export { MindMapApp };
export default MindMapApp;
