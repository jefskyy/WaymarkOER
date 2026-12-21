(() => {
  const container = document.getElementById('network');
  if (!container || !window.cytoscape) return;

  const root = { id: 'engineering', label: 'Engineering', children: JSON.parse(container.dataset.branches) };
  const stage = container.querySelector('.map-stage');
  const choices = stage.querySelector('.choices');
  const trail = container.querySelector('.map-bar span');
  const back = container.querySelector('button');
  let path = [root];
  let graph;

  function layout() {
    if (!stage.clientWidth) return;
    const current = path.at(-1);
    const count = current.children.length;
    const narrow = stage.clientWidth < 490;
    const radius = Math.max(124, count * 32);
    const height = count <= 2 && !narrow ? 176 : radius * 2 + 104;
    stage.style.height = height + 'px';
    if (!graph) {
      graph = cytoscape({
        container: stage.querySelector('.graph'),
        layout: { name: 'preset', fit: false }, userPanningEnabled: false,
        userZoomingEnabled: false, autoungrabify: true, autounselectify: true,
        style: [
          { selector: 'node', style: { width: 136, height: 78, shape: 'round-rectangle',
            'background-color': '#FFFFFF', 'border-color': '#386B66', 'border-width': 2 } },
          { selector: '#center', style: { shape: 'ellipse', width: 116, height: 116,
            'background-color': '#394C39', 'border-color': '#394C39' } },
          { selector: 'edge', style: { width: 3, 'line-color': '#386B66' } }
        ]
      });
    }
    graph.resize();
    const nodes = [{ data: { id: 'center' }, position: { x: 0, y: 0 } }];
    current.children.forEach((child, i) => {
      const angle = (narrow || count > 2 ? -Math.PI / 2 : Math.PI) + i * 2 * Math.PI / count;
      const direction = count === 1 ? -1 : 1;
      nodes.push({ data: { id: child.id }, position: {
        x: direction * Math.cos(angle) * Math.max(185, radius),
        y: direction * Math.sin(angle) * radius
      } });
    });
    graph.batch(() => {
      graph.elements().remove();
      graph.add(nodes);
      graph.add(current.children.map(child => ({ data: { source: 'center', target: child.id } })));
    });
    graph.zoom(Math.min(1.1, (stage.clientWidth - 24) / (narrow && count <= 2 ? 140 : 2 * Math.max(185, radius) + 140),
      (height - 20) / (count <= 2 && !narrow ? 116 : radius * 2 + 80)));
    graph.pan({ x: stage.clientWidth / 2, y: height / 2 });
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

  function show(ids, focus) {
    const previous = path;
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
      const control = document.createElement(child.file ? 'a' : 'button');
      control.textContent = child.label;
      if (child.file) control.href = child.file;
      else control.onclick = () => {
        const route = [...path.slice(1), child].map(item => item.id);
        history.pushState({ mapPath: route }, '');
        show(route, true);
      };
      choices.append(control);
    }
    layout();
    if (focus && stage.clientWidth) {
      const restored = current.children.indexOf(previous[path.length]);
      const target = choices.children[Math.max(0, restored) + 1];
      // Fragment history can focus #home after popstate returns.
      requestAnimationFrame(() => target.focus({ preventScroll: true }));
    }
  }

  back.onclick = () => history.back();
  window.addEventListener('popstate', () => {
    const ids = history.state?.mapPath ?? [];
    if (ids.length === path.length - 1 && ids.every((id, i) => path[i + 1].id === id)) return;
    show(ids, true);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && path.length > 1 && stage.clientWidth &&
        !document.querySelector('dialog[open]')) {
      event.preventDefault();
      history.back();
    }
  });
  container.hidden = false;
  show(history.state?.mapPath ?? [], false);
  new ResizeObserver(layout).observe(stage);
})();
