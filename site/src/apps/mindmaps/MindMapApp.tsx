import React, { useMemo, useState } from 'react';
import type { MindMapDataset, MindMapNode } from './types';
import { ViewSwitcher, type MindMapViewId } from './views/ViewSwitcher';
import { AtlasView } from './views/AtlasView';
import { DiagramsView } from './views/DiagramsView';
import { CompareView } from './views/CompareView';

// Re-exports for back-compat with existing consumers (do NOT remove until all
// imports of these helpers from MindMapApp have been migrated to AtlasView).
export { buildInitialCollapsed, buildBreadcrumbPath, markdownToHtml } from './views/AtlasView';

export function countAtlasNodes(dataset: MindMapDataset): number {
  let count = 0;
  const stack: MindMapNode[] = dataset.manifest.tabs
    .map((tab) => dataset.tabs[tab.id])
    .filter((node): node is MindMapNode => Boolean(node));
  while (stack.length > 0) {
    const node = stack.pop()!;
    count += 1;
    if (node.children) {
      for (const child of node.children) {
        stack.push(child);
      }
    }
  }
  return count;
}

export function isStubTopic(dataset: MindMapDataset): boolean {
  return dataset.manifest.tabs.length <= 1 && countAtlasNodes(dataset) <= 5;
}

interface MindMapAppProps {
  dataset: MindMapDataset;
}

const MindMapApp: React.FC<MindMapAppProps> = ({ dataset }) => {
  const counts = useMemo(() => ({
    diagrams: dataset.manifest.diagrams?.length ?? 0,
    comparisons: dataset.manifest.comparisons?.length ?? 0,
    atlas: dataset.manifest.tabs.length,
  }), [dataset]);

  const isStub = useMemo(() => isStubTopic(dataset), [dataset]);

  // Default to Diagrams when at least one is authored, else fall back to Atlas.
  const initialView: MindMapViewId = counts.diagrams > 0 ? 'diagrams' : 'atlas';
  const [view, setView] = useState<MindMapViewId>(initialView);

  return (
    <div className="mindmap-shell">
      {isStub && (
        <div className="mindmap-stub-banner" role="status">
          <span className="mindmap-stub-badge">Stub / Concept Overview</span>
          <span className="mindmap-stub-banner__copy">
            Diagram-first overview module ({counts.diagrams} diagram{counts.diagrams === 1 ? '' : 's'}). Full multi-tab Atlas and differential Compare matrix are not yet expanded for this topic.
          </span>
        </div>
      )}
      <ViewSwitcher value={view} onChange={setView} counts={counts} />
      {view === 'diagrams' && <DiagramsView dataset={dataset} />}
      {view === 'compare'  && <CompareView dataset={dataset} />}
      {view === 'atlas'    && <AtlasView dataset={dataset} />}
    </div>
  );
};

export { MindMapApp };
export default MindMapApp;
