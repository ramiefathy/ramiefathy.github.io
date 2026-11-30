import { createStudioStore, createInitialStudioState } from './core/state.js'

import * as organizerTool from './tools/organizer.js'
import * as extractTool from './tools/extract.js'
import * as imageTool from './tools/image.js'
import * as stampTool from './tools/stamp.js'
import * as assembleTool from './tools/assemble.js'
import * as metadataTool from './tools/metadata.js'
import * as compressTool from './tools/compress.js'
import * as textExtractTool from './tools/textextract.js'

const TOOL_REGISTRY = [
  organizerTool,
  extractTool,
  imageTool,
  stampTool,
  assembleTool,
  metadataTool,
  compressTool,
  textExtractTool
]

const TOOL_MAP = new Map(TOOL_REGISTRY.map((tool) => [tool.id, tool]))

function getToolFromQuery() {
  const params = new URLSearchParams(window.location.search)
  const toolFromQuery = params.get('tool') || 'organizer'
  if (TOOL_MAP.has(toolFromQuery)) {
    return toolFromQuery
  }

  if (toolFromQuery === 'merger') return 'assemble'
  if (toolFromQuery === 'splitter') return 'extract'
  if (toolFromQuery === 'extractor') return 'textextract'
  return 'organizer'
}

function updateQueryTool(toolId) {
  const url = new URL(window.location.href)
  url.searchParams.set('tool', toolId)
  window.history.replaceState({}, '', url)
}

function createSection(title) {
  const section = document.createElement('section')
  section.className = 'legacy-workflow__section'
  const heading = document.createElement('h2')
  heading.textContent = title
  section.append(heading)
  return section
}

function clear(target) {
  while (target.firstChild) target.firstChild.remove()
}

function createToolButton(tool, activeTool, onClick) {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'pdf-studio__tool-button legacy-focus-ring'
  button.dataset.tool = tool.id
  if (tool.id === activeTool) {
    button.classList.add('is-active')
    button.setAttribute('aria-current', 'page')
  }

  const label = document.createElement('span')
  label.textContent = tool.navLabel || tool.label
  const badge = document.createElement('span')
  badge.className = 'caption'
  badge.textContent = tool.badge || ''

  button.append(label, badge)
  button.addEventListener('click', () => onClick(tool.id))
  return button
}

function renderToolNav(root, store, onToolChange) {
  clear(root)
  const heading = document.createElement('h2')
  heading.textContent = 'PDF Studio'
  const description = document.createElement('p')
  description.className = 'pdf-studio__tool-description'
  description.textContent = 'Local-first utilities for page editing, extraction, packaging, and document cleanup.'
  const nav = document.createElement('nav')
  nav.className = 'pdf-studio__tool-list'
  nav.setAttribute('aria-label', 'PDF Studio tools')

  const activeTool = store.getState().activeTool
  TOOL_REGISTRY.forEach((tool) => {
    nav.append(createToolButton(tool, activeTool, onToolChange))
  })

  root.append(heading, description, nav)
}

function createContext(primaryPanel, secondaryPanel, store, isCurrentMount) {
  let statusHost = null
  const removeStatusHost = () => {
    if (statusHost) {
      statusHost.remove()
      statusHost = null
    }
  }

  return {
    primaryPanel,
    secondaryPanel,
    store,
    createSection,
    clear,
    isActive: isCurrentMount,
    setStatus(message, tone = 'default') {
      if (!isCurrentMount()) return
      if (!message) {
        removeStatusHost()
        return
      }
      if (!statusHost || !statusHost.isConnected) {
        statusHost = document.createElement('div')
        statusHost.className = 'pdf-studio__status-host'
        secondaryPanel.append(statusHost)
      }
      if (tone === 'error') {
        window.LegacyStatus?.showError(statusHost, message)
      } else if (tone === 'success') {
        window.LegacyStatus?.showSuccess(statusHost, message)
      } else {
        const panel = document.createElement('section')
        panel.className = tone === 'warning'
          ? 'legacy-status-panel is-warning'
          : 'legacy-status-panel'
        panel.setAttribute('role', 'status')
        panel.setAttribute('aria-live', 'polite')
        if (tone === 'warning') {
          const heading = document.createElement('h3')
          heading.textContent = 'Character Notice'
          panel.append(heading)
        }
        const text = document.createElement('p')
        text.textContent = message
        panel.append(text)
        statusHost.replaceChildren(panel)
      }
    }
  }
}

async function bootstrap() {
  const navRoot = document.getElementById('pdf-studio-nav')
  const primaryPanel = document.getElementById('pdf-studio-primary')
  const secondaryPanel = document.getElementById('pdf-studio-secondary')

  if (!navRoot || !primaryPanel || !secondaryPanel) {
    console.error('PDF Studio mount nodes not found.')
    return
  }

  const store = createStudioStore({
    ...createInitialStudioState(),
    activeTool: getToolFromQuery()
  })

  let cleanupCurrentTool = null
  let mountSequence = 0

  const mountActiveTool = async () => {
    const token = ++mountSequence
    const activeTool = store.getState().activeTool
    const tool = TOOL_MAP.get(activeTool) || organizerTool
    updateQueryTool(tool.id)

    if (typeof cleanupCurrentTool === 'function') {
      cleanupCurrentTool()
      cleanupCurrentTool = null
    }

    clear(primaryPanel)
    clear(secondaryPanel)

    const title = document.getElementById('pdf-studio-title')
    const subtitle = document.getElementById('pdf-studio-subtitle')
    if (title) title.textContent = tool.label
    if (subtitle) subtitle.textContent = tool.description

    renderToolNav(navRoot, store, (toolId) => {
      store.dispatch({ type: 'SET_TOOL', tool: toolId })
      mountActiveTool().catch((error) => {
        console.error(error)
        window.LegacyStatus?.showError?.(secondaryPanel, error?.message || 'Failed to switch tools.')
      })
    })

    const context = createContext(primaryPanel, secondaryPanel, store, () => token === mountSequence)
    const cleanup = await tool.mount(context)
    if (token !== mountSequence) {
      if (typeof cleanup === 'function') cleanup()
      return
    }
    cleanupCurrentTool = typeof cleanup === 'function' ? cleanup : null
  }

  await mountActiveTool()
}

document.addEventListener('DOMContentLoaded', () => {
  bootstrap().catch((error) => {
    console.error('Failed to initialize PDF Studio', error)
  })
})
