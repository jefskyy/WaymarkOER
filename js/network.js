(() => {
  const container = document.getElementById('network');
  if (!container || !window.cytoscape) return;

  const branches = JSON.parse(container.dataset.branches);
  const elements = [{ data: { id: 'engineering', label: 'Engineering' } }];
  for (const [id, label] of branches) {
    elements.push({ data: { id, label } },
      { data: { id: 'branch-' + id, source: 'engineering', target: id } });
  }

  // Delay initialization when a bookmarked section hides Home.
  let graph;
  container.hidden = false;
  new ResizeObserver(() => {
    if (!container.clientWidth) return;
    const narrow = container.clientWidth < 490;
    const count = branches.length;
    const radius = Math.max(114, count * 30);
    const height = count <= 2 && !narrow ? 180 : radius * 2 + 112;
    container.style.height = height + 'px';
    if (!graph) {
      graph = cytoscape({
        container, elements, layout: { name: 'preset', fit: false },
        userPanningEnabled: false, userZoomingEnabled: false,
        autoungrabify: true, autounselectify: true,
        style: [
          { selector: 'node', style: {
            label: 'data(label)', 'text-wrap': 'wrap', 'text-max-width': 109,
            'text-valign': 'center', 'font-family': 'Arial', 'font-weight': 600,
            'font-size': 14, 'line-height': 1.25, color: '#394C39',
            width: 130, height: 78, shape: 'round-rectangle',
            'background-color': '#FFFFFF', 'border-color': '#386B66', 'border-width': 2
          }},
          { selector: '#engineering', style: {
            shape: 'ellipse', height: 116, width: 116, color: '#FFFFFF',
            'background-color': '#394C39', 'border-color': '#394C39'
          }},
          { selector: 'edge', style: { width: 3, 'line-color': '#386B66' }}
        ]
      });
    }
    graph.resize();
    graph.nodes().positions(node => {
      if (node.id() === 'engineering') return { x: 0, y: 0 };
      const i = branches.findIndex(([id]) => id === node.id());
      const angle = (narrow || count > 2 ? -Math.PI / 2 : Math.PI) + i * 2 * Math.PI / count;
      return { x: Math.cos(angle) * Math.max(185, radius), y: Math.sin(angle) * radius };
    });
    graph.fit(graph.elements(), 16);
  }).observe(container);
})();
