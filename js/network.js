function discoveryOrders(disciplines) {
  const topics = new Map();
  for (const discipline of disciplines) {
    for (const { id, label, children } of discipline.children) {
      if (!topics.has(id)) topics.set(id, { id, label, children: [] });
      topics.get(id).children.push({ id: discipline.id, label: discipline.label, children });
    }
  }
  return {
    discipline: disciplines,
    topic: [...topics.values()].sort((a, b) => a.label.localeCompare(b.label, 'en'))
  };
}

if (typeof module !== 'undefined') module.exports = { discoveryOrders };

if (typeof document !== 'undefined') initializeNetwork();

function initializeNetwork() {
  const container = document.getElementById('network');
  if (!container || !window.cytoscape) return;

  const archived = document.body.classList.contains('graveyard');
  const switchLink = document.querySelector('.collections a');
  const defaultOrder = new URLSearchParams(location.search).get('order') === 'topic' ? 'topic' : 'discipline';
  const disciplines = JSON.parse(container.dataset.branches);
  const orders = discoveryOrders(disciplines);
  const picker = container.querySelector('.map-order');
  let order;
  const root = { id: 'engineering', label: archived ? 'Graveyard' : 'Engineering' };
  const stage = container.querySelector('.map-stage');
  const choices = container.querySelector('.choices');
  const trail = container.querySelector('.map-bar span');
  const back = container.querySelector('button');
  let path = [root];
  let graph;

  function layout() {
    if (!stage.clientWidth) return;
    const current = path.at(-1);
    const count = current.children.length;
    const size = stage.clientWidth;
    const scale = Math.min(1.15, Math.max(.83, size / 410));
    const radius = size / 2 - 44 * scale;
    if (!graph) {
      graph = cytoscape({
        container: stage.querySelector('.graph'),
        layout: { name: 'preset', fit: false }, userPanningEnabled: false,
        userZoomingEnabled: false, autoungrabify: true, autounselectify: true,
        style: [
          { selector: 'node', style: { width: 132, height: 60, shape: 'round-rectangle',
            'background-color': '#FFFFFF', 'border-color': '#386B66', 'border-width': 2 } },
          { selector: 'node.tombstone', style: { 'background-opacity': 0, 'border-width': 0 } },
          { selector: '#center', style: { shape: 'ellipse', width: 126, height: 100,
            'background-color': '#394C39', 'border-color': '#394C39' } },
          { selector: 'edge', style: { width: 3, 'line-color': '#386B66' } }
        ]
      });
    }
    graph.resize();
    const nodes = [{ data: { id: 'center' }, position: { x: 0, y: 0 } }];
    current.children.forEach((child, i) => {
      const start = count === 1 ? Math.PI / 2 : -Math.PI / 2 - (count === 2 ? .48 : 0);
      const angle = start + i * 2 * Math.PI / count;
      nodes.push({ classes: archived && child.file ? 'tombstone' : '', data: { id: child.id }, position: {
        x: Math.cos(angle) * (size / 2 - 76 * scale) / scale,
        y: Math.sin(angle) * radius / scale
      } });
    });
    graph.batch(() => {
      graph.elements().remove();
      graph.add(nodes);
      graph.add(current.children.map(child => ({ data: { source: 'center', target: child.id } })));
    });
    graph.zoom(scale);
    graph.pan({ x: size / 2, y: size / 2 });
    // Native controls cover the canvas nodes, including their keyboard focus targets.
    nodes.forEach(({ data }, i) => {
      const node = graph.getElementById(data.id);
      const { x, y } = node.renderedPosition();
      Object.assign(choices.children[i].style, {
        left: x + 'px', top: y + 'px', width: node.renderedWidth() + 'px',
        height: node.renderedHeight() + 'px', fontSize: 14 * graph.zoom() + 'px'
      });
    });
  }

  function focusNode(node) {
    node.focus({ preventScroll: true });
    node.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
  }

  function show(ids, focus) {
    const previous = path;
    order = history.state?.mapOrder ?? defaultOrder;
    switchLink.search = order === 'topic' ? '?order=topic' : '';
    root.children = orders[order];
    picker.querySelector(`[value="${order}"]`).checked = true;
    if (!stage) return;
    path = [root];
    for (const id of ids) {
      const child = path.at(-1).children.find(item => item.id === id);
      if (!child?.children) break;
      path.push(child);
    }
    back.hidden = path.length === 1;
    trail.textContent = path.map(item => item.label).join(' › ');
    const current = path.at(-1);
    const center = document.createElement('span');
    center.textContent = current.label;
    choices.replaceChildren(center);
    for (const child of current.children) {
      const control = document.createElement('button');
      control.textContent = child.label;
      if (child.file) {
        if (archived) {
          control.className = 'tombstone';
          control.setAttribute('aria-label', child.label + ', archived link');
        }
        control.setAttribute('aria-haspopup', 'dialog');
        control.onclick = () => {
          const panel = document.getElementById('details-' + child.id);
          panel.showModal();
          panel.scrollTop = 0;
        };
      } else control.onclick = () => {
        const route = [...path.slice(1), child].map(item => item.id);
        history.pushState({ mapOrder: order, mapPath: route }, '');
        show(route, true);
      };
      choices.append(control);
    }
    layout();
    if (focus && stage.clientWidth) {
      const restored = current.children.indexOf(previous[path.length]);
      const target = choices.children[Math.max(0, restored) + 1];
      // Fragment history can focus #home after popstate returns.
      requestAnimationFrame(() => focusNode(target));
    }
  }

  choices?.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const buttons = [...choices.querySelectorAll('button')];
    focusNode(buttons[(buttons.indexOf(event.target) + step + buttons.length) % buttons.length]);
  });

  // Keep the generated cards readable inline when scripting is unavailable.
  for (const card of document.querySelectorAll('.selection')) {
    const panel = document.createElement('dialog');
    panel.className = 'tool-panel';
    panel.id = 'details-' + card.querySelector('code').textContent;
    const title = card.querySelector('h2');
    title.id = panel.id + '-title';
    panel.setAttribute('aria-labelledby', title.id);
    const close = document.createElement('button');
    close.className = 'close-panel';
    close.textContent = 'Close ×';
    close.onclick = () => panel.close();
    card.replaceWith(panel);
    panel.append(close, card);
    panel.addEventListener('click', event => {
      if (event.target.closest('.badges a') && !event.ctrlKey && !event.metaKey) panel.close();
    });
  }

  picker.addEventListener('change', event => {
    history.pushState({ mapOrder: event.target.value, mapPath: [] }, '');
    show([], false);
  });

  if (back) back.onclick = () => history.back();
  window.addEventListener('popstate', () => {
    document.querySelector('.tool-panel[open]')?.close();
    const ids = history.state?.mapPath ?? [];
    const nextOrder = history.state?.mapOrder ?? defaultOrder;
    if (nextOrder === order && ids.length === path.length - 1 && ids.every((id, i) => path[i + 1].id === id)) return;
    show(ids, true);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !event.repeat && path.length > 1 && stage.clientWidth &&
        !document.querySelector('dialog[open]')) {
      event.preventDefault();
      history.back();
    }
  });
  container.hidden = false;
  document.querySelector('.map-help').hidden = !stage;
  // Rebuild both levels so Escape from a search result follows the usual path.
  const requested = new URLSearchParams(location.search).get('tool');
  let selected;
  if (requested && !history.state?.mapPath) {
    for (const first of orders[defaultOrder]) {
      const second = first.children.find(branch => branch.children.some(tool => tool.id === requested));
      if (!second) continue;
      selected = second.children.findIndex(tool => tool.id === requested);
      const url = new URL(location.href);
      url.searchParams.delete('tool');
      history.replaceState({ mapPath: [] }, '', url);
      history.pushState({ mapPath: [first.id] }, '');
      history.pushState({ mapPath: [first.id, second.id] }, '');
      break;
    }
  }
  show(history.state?.mapPath ?? [], false);
  if (selected !== undefined) focusNode(choices.children[selected + 1]);
  if (stage) new ResizeObserver(layout).observe(stage);
}
