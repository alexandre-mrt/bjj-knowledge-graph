# D3.js Force Simulation — Research for BJJ Knowledge Graph

Research date: 2026-03-26
Target: ~40 nodes, ~120 edges, clustered by BJJ position categories

---

## 1. Force Simulation Tuning

### Core Parameters

| Parameter | Default | Recommended (40-50 nodes) | Notes |
|-----------|---------|--------------------------|-------|
| `forceCharge.strength` | -30 | -150 to -300 | Higher negative = more repulsion. For 40+ nodes with many edges, -200 to -300 prevents overlap while keeping graph compact |
| `forceLink.distance` | 30 | 60-120 | Should scale with node radius. For labeled nodes, 80-100 works well |
| `forceLink.strength` | auto (1/count) | 0.3-0.7 | Default is 1/min(count(source), count(target)). Override for uniform tension |
| `forceCollide.radius` | - | nodeRadius + padding (e.g. 25-40) | Prevents node overlap. Set to node visual radius + 5-10px buffer |
| `velocityDecay` | 0.4 | 0.3-0.5 | Lower = more momentum (nodes slide further). 0.3 for fluid feel, 0.5 for snappy |
| `alphaDecay` | 0.0228 | 0.005-0.02 | Lower = longer simulation (more iterations to settle). 0.01 gives ~450 ticks |
| `alphaMin` | 0.001 | 0.001 | When alpha drops below this, simulation stops |
| `alphaTarget` | 0 | 0 (0.3 during drag) | Set to 0.3 during drag to "reheat", back to 0 on release |

### How Parameters Interact

The simulation loop per tick:
1. `alpha += (alphaTarget - alpha) * alphaDecay`
2. Each force is applied with current `alpha`
3. `velocity *= (1 - velocityDecay)`
4. `position += velocity`

Natural tick count: `ceil(log(alphaMin) / log(1 - alphaDecay))` — default is ~300 ticks.

### Recommended Configuration for BJJ Graph (~40 nodes, ~120 edges)

```typescript
const simulation = d3.forceSimulation(nodes)
  .force("link", d3.forceLink(links)
    .id(d => d.id)
    .distance(d => 80 + d.weight * 10)  // longer links for weaker connections
    .strength(0.4)
  )
  .force("charge", d3.forceManyBody()
    .strength(-250)
    .distanceMax(400)  // limit charge range for performance
  )
  .force("center", d3.forceCenter(width / 2, height / 2))
  .force("collide", d3.forceCollide()
    .radius(d => d.radius + 8)
    .strength(0.7)
    .iterations(2)
  )
  .velocityDecay(0.35)
  .alphaDecay(0.01)
  .alphaMin(0.001);
```

Key insight: `distanceMax` on charge force limits the range of repulsion, which both improves performance (skips distant node pairs) and keeps clusters from flying apart.

---

## 2. Cluster Forces

### Option A: d3-force-cluster (ericsoco)

NPM: `d3-force-cluster` — pulls nodes toward cluster center points.

```typescript
import { forceCluster } from "d3-force-cluster";

// Define cluster centers (one per BJJ position category)
const clusterCenters = {
  guard: { x: 200, y: 300 },
  mount: { x: 500, y: 150 },
  back: { x: 600, y: 400 },
  standing: { x: 100, y: 100 },
};

simulation.force("cluster", forceCluster()
  .centers(d => clusterCenters[d.category])
  .strength(0.2)        // 0-1, how strongly nodes pull toward center
  .centerInertia(0.1)   // 0-1, how much centers resist movement
);
```

### Option B: Custom Cluster Force (Recommended — More Control)

```typescript
function forceCluster(clusterCenters: Record<string, {x: number, y: number}>) {
  const strength = 0.15;
  let nodes: SimulationNode[];

  function force(alpha: number) {
    for (const node of nodes) {
      const center = clusterCenters[node.category];
      if (!center) continue;
      node.vx -= (node.x - center.x) * strength * alpha;
      node.vy -= (node.y - center.y) * strength * alpha;
    }
  }

  force.initialize = (_nodes: SimulationNode[]) => { nodes = _nodes; };
  return force;
}

simulation.force("cluster", forceCluster(clusterCenters));
```

### Option C: d3-force-clustering (vasturiano)

NPM: `d3-force-clustering` — groups nodes by shared cluster ID using spring-like force toward dynamic centroid. Works with d3-force-3d too. More dynamic than Option A because the center is computed as the weighted centroid of cluster members (no fixed centers needed).

### Gravity Wells Pattern

For the BJJ graph, position categories as gravity wells works well:
- Compute initial cluster positions in a radial layout (categories evenly spaced on a circle)
- Apply cluster force with strength 0.1-0.3
- Combine with charge force at -200 to -300 so nodes within clusters still repel slightly

```typescript
// Compute cluster centers radially
const categories = ["guard", "half_guard", "mount", "side_control", "back", "standing", "turtle"];
const angleStep = (2 * Math.PI) / categories.length;
const clusterRadius = Math.min(width, height) * 0.3;

const clusterCenters = Object.fromEntries(
  categories.map((cat, i) => [
    cat,
    {
      x: width / 2 + clusterRadius * Math.cos(i * angleStep - Math.PI / 2),
      y: height / 2 + clusterRadius * Math.sin(i * angleStep - Math.PI / 2),
    },
  ])
);
```

---

## 3. Visual Best Practices

### 3.1 Curved Edges for Bidirectional Links

When two nodes share multiple edges (or bidirectional links), use quadratic Bezier curves with mirrored offsets:

```typescript
function linkPath(d: LinkDatum): string {
  const dx = d.target.x - d.source.x;
  const dy = d.target.y - d.source.y;
  const dr = Math.sqrt(dx * dx + dy * dy);

  // For bidirectional: curve in opposite directions
  // linknum: +1 for first direction, -1 for reverse
  const sweep = d.linknum > 0 ? 1 : 0;
  const curvature = dr * 0.3;  // adjust for more/less curve

  return `M${d.source.x},${d.source.y}A${curvature},${curvature} 0 0,${sweep} ${d.target.x},${d.target.y}`;
}

// Alternative: quadratic Bezier with offset control point
function linkPathBezier(d: LinkDatum): string {
  const midX = (d.source.x + d.target.x) / 2;
  const midY = (d.source.y + d.target.y) / 2;
  const dx = d.target.x - d.source.x;
  const dy = d.target.y - d.source.y;
  const norm = Math.sqrt(dx * dx + dy * dy);

  // Perpendicular offset
  const offset = 30 * d.linknum;  // linknum: 1, -1, 2, -2...
  const cpX = midX + (dy / norm) * offset;
  const cpY = midY - (dx / norm) * offset;

  return `M${d.source.x},${d.source.y}Q${cpX},${cpY} ${d.target.x},${d.target.y}`;
}
```

Pre-processing step to assign `linknum`:

```typescript
function assignLinkNumbers(links: LinkDatum[]) {
  const linkCount: Record<string, number> = {};

  for (const link of links) {
    const key = [link.source, link.target].sort().join("-");
    linkCount[key] = (linkCount[key] || 0) + 1;
    link.linknum = linkCount[key] % 2 === 0
      ? linkCount[key] / 2
      : -(Math.ceil(linkCount[key] / 2));
  }
}
```

### 3.2 Edge Thickness Proportional to Weight

```typescript
linkElements
  .attr("stroke-width", d => Math.max(1, Math.sqrt(d.weight) * 2))
  // or linear scale:
  // .attr("stroke-width", d => weightScale(d.weight))

const weightScale = d3.scaleLinear()
  .domain([d3.min(links, d => d.weight), d3.max(links, d => d.weight)])
  .range([1, 6]);
```

### 3.3 Edge Particle Animations

Two approaches:

**Approach A: SVG path animation with getPointAtLength**

```typescript
function animateParticle(pathElement: SVGPathElement, duration: number) {
  const totalLength = pathElement.getTotalLength();

  const particle = svg.append("circle")
    .attr("r", 3)
    .attr("fill", "#00ffaa")
    .attr("opacity", 0.8);

  function tick() {
    const t = (performance.now() % duration) / duration;
    const point = pathElement.getPointAtLength(t * totalLength);
    particle.attr("cx", point.x).attr("cy", point.y);
    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}
```

**Approach B: Canvas-based particles (vasturiano/force-graph)**

The `force-graph` library by vasturiano has built-in link directional particles:

```typescript
import ForceGraph from "force-graph";

const graph = ForceGraph()(container)
  .graphData({ nodes, links })
  .linkDirectionalParticles(d => d.weight)  // number of particles
  .linkDirectionalParticleSpeed(0.005)      // ratio of link length per frame
  .linkDirectionalParticleColor(() => "#00ffaa")
  .linkDirectionalParticleWidth(3);
```

**Approach C: Custom canvas particles (DIY)**

```typescript
interface Particle {
  link: LinkDatum;
  t: number;      // 0-1 position along link
  speed: number;
}

const particles: Particle[] = [];

function emitParticle(link: LinkDatum) {
  particles.push({ link, t: 0, speed: 0.005 + Math.random() * 0.003 });
}

function drawParticles(ctx: CanvasRenderingContext2D) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.t += p.speed;
    if (p.t > 1) { particles.splice(i, 1); continue; }

    const x = p.link.source.x + (p.link.target.x - p.link.source.x) * p.t;
    const y = p.link.source.y + (p.link.target.y - p.link.source.y) * p.t;

    ctx.beginPath();
    ctx.arc(x, y, 2, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(0, 255, 170, ${1 - p.t})`;  // fade out
    ctx.fill();
  }
}
```

### 3.4 Node Glow/Pulse Effects (SVG Filters)

```html
<defs>
  <!-- Base glow filter -->
  <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
    <feGaussianBlur stdDeviation="4" result="coloredBlur" />
    <feMerge>
      <feMergeNode in="coloredBlur" />
      <feMergeNode in="SourceGraphic" />
    </feMerge>
  </filter>

  <!-- Stronger glow for hover -->
  <filter id="glow-hover" x="-50%" y="-50%" width="200%" height="200%">
    <feGaussianBlur stdDeviation="8" result="coloredBlur" />
    <feMerge>
      <feMergeNode in="coloredBlur" />
      <feMergeNode in="SourceGraphic" />
    </feMerge>
  </filter>

  <!-- Colored glow per category -->
  <filter id="glow-guard" x="-50%" y="-50%" width="200%" height="200%">
    <feGaussianBlur stdDeviation="5" result="blur" />
    <feColorMatrix in="blur" type="matrix" values="
      0 0 0 0 0.2
      0 0 0 0 0.8
      0 0 0 0 1.0
      0 0 0 0.6 0" result="coloredBlur" />
    <feMerge>
      <feMergeNode in="coloredBlur" />
      <feMergeNode in="SourceGraphic" />
    </feMerge>
  </filter>
</defs>
```

Apply in D3:

```typescript
nodeElements
  .style("filter", "url(#glow)")
  .on("mouseenter", function() {
    d3.select(this).style("filter", "url(#glow-hover)");
  })
  .on("mouseleave", function() {
    d3.select(this).style("filter", "url(#glow)");
  });
```

CSS pulse animation:

```css
@keyframes pulse-glow {
  0%, 100% { filter: url(#glow); }
  50% { filter: url(#glow-hover); }
}

.node-highlighted {
  animation: pulse-glow 2s ease-in-out infinite;
}
```

### 3.5 Cluster Background Shapes (Convex Hull)

```typescript
import { polygonHull } from "d3-polygon";

function computeClusterHulls(nodes: SimulationNode[], padding = 30) {
  const groups = d3.group(nodes, d => d.category);
  const hulls: Array<{ category: string; path: string }> = [];

  for (const [category, groupNodes] of groups) {
    if (groupNodes.length < 3) continue;

    // Add padded points in 8 directions per node for rounded hull
    const paddedPoints: [number, number][] = [];
    for (const node of groupNodes) {
      for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) {
        paddedPoints.push([
          node.x + padding * Math.cos(angle),
          node.y + padding * Math.sin(angle),
        ]);
      }
    }

    const hull = polygonHull(paddedPoints);
    if (hull) {
      const line = d3.line().curve(d3.curveCatmullRomClosed.alpha(0.8));
      hulls.push({ category, path: line(hull) });
    }
  }

  return hulls;
}

// Render hulls behind nodes
const hullPaths = svg.selectAll(".cluster-hull")
  .data(computeClusterHulls(nodes))
  .join("path")
    .attr("class", "cluster-hull")
    .attr("d", d => d.path)
    .attr("fill", d => categoryColor(d.category))
    .attr("fill-opacity", 0.06)
    .attr("stroke", d => categoryColor(d.category))
    .attr("stroke-opacity", 0.15)
    .attr("stroke-width", 1.5);
```

Key technique: adding 8 padded points per node (in a circle around each node) before computing the hull creates smooth, rounded cluster boundaries. Using `d3.curveCatmullRomClosed` instead of linear interpolation makes the boundary even smoother.

### 3.6 Label Collision Avoidance

**Best approach: use labels as invisible force nodes.**

```typescript
// Add label nodes to the simulation
const labelNodes = nodes.map(d => ({
  ...d,
  isLabel: true,
  parentId: d.id,
}));

// Add label-to-parent links (short, stiff)
const labelLinks = labelNodes.map(d => ({
  source: d.parentId,
  target: d.id + "-label",
  distance: 20,
}));

// Alternative: forceCollide on labels with their bounding box
simulation.force("labelCollide", d3.forceCollide()
  .radius(d => d.isLabel ? d.labelWidth / 2 : d.radius)
  .strength(0.5)
);
```

**Simpler approach: strategic label placement with occlusion check.**

```typescript
function positionLabels(nodes: SimulationNode[]) {
  const occupied: Array<DOMRect> = [];

  for (const node of nodes) {
    // Try 4 positions: right, left, above, below
    const positions = [
      { x: node.x + node.radius + 4, y: node.y, anchor: "start" },
      { x: node.x - node.radius - 4, y: node.y, anchor: "end" },
      { x: node.x, y: node.y - node.radius - 8, anchor: "middle" },
      { x: node.x, y: node.y + node.radius + 14, anchor: "middle" },
    ];

    for (const pos of positions) {
      const bbox = estimateBBox(node.label, pos.x, pos.y);
      if (!occupied.some(r => overlaps(r, bbox))) {
        node.labelPos = pos;
        occupied.push(bbox);
        break;
      }
    }
  }
}
```

### 3.7 Arrow Markers on Curved Paths

```typescript
// Define marker
svg.append("defs").selectAll("marker")
  .data(["arrow"])
  .join("marker")
    .attr("id", "arrow")
    .attr("viewBox", "0 -5 10 10")
    .attr("refX", 20)     // offset from node center (adjust to nodeRadius + arrowSize)
    .attr("refY", 0)
    .attr("markerWidth", 8)
    .attr("markerHeight", 8)
    .attr("orient", "auto")
  .append("path")
    .attr("d", "M0,-4L8,0L0,4")
    .attr("fill", "#999");

// Apply to curved links
linkElements.attr("marker-end", "url(#arrow)");
```

Important: for curved paths, `refX` needs careful tuning because the marker orients to the path tangent at the endpoint. For arcs, the tangent angle differs from a straight line. Adjust `refX` to be `nodeRadius + markerWidth/2` and test visually.

For colored arrows matching link color, create one marker per color:

```typescript
const colors = [...new Set(links.map(d => d.color))];
svg.select("defs").selectAll("marker.arrow")
  .data(colors)
  .join("marker")
    .attr("id", d => `arrow-${d.replace("#", "")}`)
    .attr("viewBox", "0 -5 10 10")
    .attr("refX", 20)
    .attr("refY", 0)
    .attr("markerWidth", 8)
    .attr("markerHeight", 8)
    .attr("orient", "auto")
  .append("path")
    .attr("d", "M0,-4L8,0L0,4")
    .attr("fill", d => d);
```

---

## 4. Interaction Patterns

### 4.1 Smooth Zoom-to-Node on Click

```typescript
const zoom = d3.zoom<SVGSVGElement, unknown>()
  .scaleExtent([0.3, 5])
  .on("zoom", (event) => {
    container.attr("transform", event.transform);
  });

svg.call(zoom);

function zoomToNode(node: SimulationNode, scale = 2) {
  const transform = d3.zoomIdentity
    .translate(width / 2, height / 2)
    .scale(scale)
    .translate(-node.x, -node.y);

  svg.transition()
    .duration(750)
    .ease(d3.easeCubicInOut)
    .call(zoom.transform, transform);
}

// On node click
nodeElements.on("click", (event, d) => {
  event.stopPropagation();
  zoomToNode(d, 2.5);
  highlightNeighborhood(d);
});

// Click background to reset
svg.on("click", () => {
  svg.transition()
    .duration(750)
    .call(zoom.transform, d3.zoomIdentity);
  resetHighlight();
});
```

### 4.2 Neighborhood Highlighting

Pre-compute adjacency map for O(1) neighbor lookup:

```typescript
const adjacencyMap = new Map<string, Set<string>>();

for (const link of links) {
  const sourceId = typeof link.source === "string" ? link.source : link.source.id;
  const targetId = typeof link.target === "string" ? link.target : link.target.id;

  if (!adjacencyMap.has(sourceId)) adjacencyMap.set(sourceId, new Set());
  if (!adjacencyMap.has(targetId)) adjacencyMap.set(targetId, new Set());
  adjacencyMap.get(sourceId)!.add(targetId);
  adjacencyMap.get(targetId)!.add(sourceId);
}

function isNeighbor(nodeId: string, targetId: string): boolean {
  return adjacencyMap.get(nodeId)?.has(targetId) ?? false;
}

function highlightNeighborhood(selectedNode: SimulationNode) {
  const neighbors = adjacencyMap.get(selectedNode.id) ?? new Set();

  nodeElements
    .transition().duration(300)
    .attr("opacity", d =>
      d.id === selectedNode.id || neighbors.has(d.id) ? 1 : 0.1
    );

  linkElements
    .transition().duration(300)
    .attr("opacity", d =>
      d.source.id === selectedNode.id || d.target.id === selectedNode.id ? 1 : 0.05
    )
    .attr("stroke-width", d =>
      d.source.id === selectedNode.id || d.target.id === selectedNode.id
        ? weightScale(d.weight) * 1.5
        : weightScale(d.weight)
    );

  labelElements
    .transition().duration(300)
    .attr("opacity", d =>
      d.id === selectedNode.id || neighbors.has(d.id) ? 1 : 0
    );
}

function resetHighlight() {
  nodeElements.transition().duration(300).attr("opacity", 1);
  linkElements.transition().duration(300).attr("opacity", 0.6);
  labelElements.transition().duration(300).attr("opacity", 1);
}
```

### 4.3 Multi-Select with Shift+Click

```typescript
const selectedNodes = new Set<string>();

nodeElements.on("click", (event, d) => {
  if (event.shiftKey) {
    // Toggle selection
    if (selectedNodes.has(d.id)) {
      selectedNodes.delete(d.id);
    } else {
      selectedNodes.add(d.id);
    }
    updateSelectionVisuals();
  } else {
    // Single select / zoom
    selectedNodes.clear();
    selectedNodes.add(d.id);
    zoomToNode(d);
  }
  event.stopPropagation();
});

function updateSelectionVisuals() {
  nodeElements.classed("selected", d => selectedNodes.has(d.id));
}
```

CSS:

```css
.node.selected {
  stroke: #fff;
  stroke-width: 3px;
  filter: url(#glow-hover);
}
```

### 4.4 Context Menu

```typescript
function showContextMenu(event: MouseEvent, node: SimulationNode) {
  event.preventDefault();
  event.stopPropagation();

  // Remove existing menu
  d3.select(".context-menu").remove();

  const menuItems = [
    { label: "View Details", action: () => showDetails(node) },
    { label: "Highlight Connections", action: () => highlightNeighborhood(node) },
    { label: "Expand Techniques", action: () => expandNode(node) },
    { label: "Pin Node", action: () => pinNode(node) },
  ];

  const menu = d3.select("body").append("div")
    .attr("class", "context-menu")
    .style("left", `${event.pageX}px`)
    .style("top", `${event.pageY}px`);

  menu.selectAll("div")
    .data(menuItems)
    .join("div")
      .attr("class", "context-menu-item")
      .text(d => d.label)
      .on("click", (e, d) => {
        d.action();
        menu.remove();
      });

  // Close on outside click
  d3.select("body").on("click.context-menu", () => {
    menu.remove();
    d3.select("body").on("click.context-menu", null);
  });
}

nodeElements.on("contextmenu", (event, d) => showContextMenu(event, d));
```

Alternative: `d3-context-menu` npm package for a lightweight plugin approach.

### 4.5 Drag Behavior

```typescript
function drag(simulation: d3.ForceSimulation<SimulationNode, SimulationLink>) {
  function dragStarted(event: d3.D3DragEvent<SVGElement, SimulationNode, SimulationNode>) {
    if (!event.active) simulation.alphaTarget(0.3).restart();
    event.subject.fx = event.subject.x;
    event.subject.fy = event.subject.y;
  }

  function dragged(event: d3.D3DragEvent<SVGElement, SimulationNode, SimulationNode>) {
    event.subject.fx = event.x;
    event.subject.fy = event.y;
  }

  function dragEnded(event: d3.D3DragEvent<SVGElement, SimulationNode, SimulationNode>) {
    if (!event.active) simulation.alphaTarget(0);
    // Unpin node (or keep pinned if desired)
    event.subject.fx = null;
    event.subject.fy = null;
  }

  return d3.drag<SVGElement, SimulationNode>()
    .on("start", dragStarted)
    .on("drag", dragged)
    .on("end", dragEnded);
}

nodeElements.call(drag(simulation));
```

Key: `alphaTarget(0.3)` on drag start reheats the simulation so other nodes react to the dragged node. `alphaTarget(0)` on end lets the simulation cool down again.

---

## 5. Performance

### Canvas vs SVG Decision Matrix

| Factor | SVG | Canvas |
|--------|-----|--------|
| Nodes < 100 | Excellent | Overkill |
| Nodes 100-500 | Sluggish | Good |
| Nodes 500+ | Unusable | Required |
| CSS styling | Native | Manual |
| Event handling | Per-element | Manual hit detection |
| Accessibility | Good (DOM) | Poor |
| Animations | CSS transitions | requestAnimationFrame |
| Text rendering | Crisp | Pixelated at low res |

**For 40 nodes / 120 edges: SVG is the clear winner.** The DOM overhead is negligible at this scale, and you get native event handling, CSS styling, SVG filters (glow effects), and crisp text rendering for free.

Consider a **hybrid approach** for particle animations only: SVG for nodes/links/labels + Canvas overlay for particles.

### Throttling Simulation Ticks

```typescript
let tickCount = 0;
const RENDER_EVERY = 2;  // render every Nth tick

simulation.on("tick", () => {
  tickCount++;
  if (tickCount % RENDER_EVERY !== 0) return;

  // Update positions
  nodeElements.attr("transform", d => `translate(${d.x},${d.y})`);
  linkElements.attr("d", linkPath);
  // ...
});
```

Not needed for 40 nodes, but useful if graph grows.

### Efficient Collision Detection

D3's forceCollide already uses a quadtree internally. For custom hit-testing (clicks on canvas):

```typescript
const quadtree = d3.quadtree<SimulationNode>()
  .x(d => d.x)
  .y(d => d.y)
  .addAll(nodes);

function findNodeAt(x: number, y: number, radius = 20): SimulationNode | undefined {
  return quadtree.find(x, y, radius);
}
```

### Other Optimizations

- `forceCharge().distanceMax(300-500)` — skip charge calculations for distant pairs
- `forceCollide().iterations(1)` — default is 1, rarely need more than 2
- Use `transform` attribute on `<g>` for node groups (single reflow) instead of updating individual `cx`, `cy`
- Batch DOM updates: group all attribute changes in a single tick handler

---

## 6. Beautiful Examples and Inspiration

### Example 1: Observable Force-Directed Graph Component
- **URL**: https://observablehq.com/@d3/force-directed-graph-component
- Les Misérables character co-occurrence network
- What makes it good: clean node coloring by cluster, smooth drag interaction, proper force tuning
- Technique: `d3.forceLink`, `d3.forceManyBody`, `d3.forceCenter`, color by group

### Example 2: Vasturiano force-graph (Canvas)
- **URL**: https://vasturiano.github.io/force-graph/
- **Particles demo**: https://vasturiano.github.io/force-graph/example/directional-links-particles/
- What makes it good: built-in directional particles, canvas performance, smooth zoom/pan
- Features: link particles, curved links, node drag, auto-sizing

### Example 3: Nadieh Bremer — Custom Cluster Force Layout
- **URL**: https://observablehq.com/@nbremer/custom-cluster-force-layout
- What makes it good: beautiful cluster separation, custom forces, radial arrangement
- Technique: custom cluster attraction force + collision + charge

### Example 4: Network Graph with d3.force Grouping
- **URL**: https://observablehq.com/@ravengao/force-directed-graph-with-cola-grouping
- Medical compound dataset with group boundaries
- What makes it good: visible cluster boundaries (hull shapes), clear group separation
- Technique: convex hull backgrounds per group

### Example 5: Visual Cinnamon — Glow Effects
- **URL**: https://www.visualcinnamon.com/2016/06/glow-filter-d3-visualization/
- What makes it good: demonstrates SVG feGaussianBlur glow filter, subtle luminous effect
- Technique: SVG filter with feGaussianBlur + feMerge for soft outer glow

### Example 6: D3 Selectable, Draggable, Zoomable Force Graph
- **URL**: https://gist.github.com/pkerpedjiev/f2e6ebb2532dae603de13f0606563f5b
- What makes it good: shift-click multi-select, box selection, combined zoom+drag
- Technique: d3.brush for selection, d3.drag for nodes, d3.zoom for pan/zoom

### What Makes Force Graphs Look Beautiful

1. **Dark background** (#0a0a1a or #111827) with light/neon node colors — high contrast, modern feel
2. **SVG glow filters** — feGaussianBlur with stdDeviation 3-6 gives soft halo
3. **Opacity hierarchy** — nodes at 1.0, links at 0.3-0.6, labels at 0.7, dimmed elements at 0.05-0.1
4. **Smooth transitions** — 300-500ms ease-in-out for all state changes
5. **Color by category** — use a curated palette (not random), 7-10 distinct hues
6. **Edge gradients** — color edges from source color to target color
7. **Subtle animation** — particles on key edges, gentle pulse on selected nodes
8. **Proper spacing** — enough charge repulsion that nodes never overlap

### Recommended Color Palette for BJJ Positions (Dark Theme)

```typescript
const categoryColors: Record<string, string> = {
  guard:        "#3b82f6",  // blue
  half_guard:   "#6366f1",  // indigo
  mount:        "#ef4444",  // red
  side_control: "#f97316",  // orange
  back:         "#a855f7",  // purple
  standing:     "#22c55e",  // green
  turtle:       "#eab308",  // yellow
  submission:   "#ec4899",  // pink
};
```

---

## 7. Recommended Architecture for BJJ Knowledge Graph

Based on all research, the recommended stack:

1. **Rendering**: SVG (40 nodes is well within SVG performance range)
2. **Physics**: d3-force with custom cluster force
3. **Edges**: Quadratic Bezier curves for bidirectional, straight for single-direction
4. **Effects**: SVG filters for glow, CSS transitions for state changes
5. **Particles**: Canvas overlay (optional, for directional flow indication)
6. **Interaction**: d3-zoom + d3-drag + custom click/hover handlers
7. **Labels**: Force-based collision avoidance or strategic placement

### Force Configuration Summary

```typescript
const simulation = d3.forceSimulation(nodes)
  .force("link", d3.forceLink(links).id(d => d.id).distance(90).strength(0.4))
  .force("charge", d3.forceManyBody().strength(-250).distanceMax(400))
  .force("center", d3.forceCenter(width / 2, height / 2).strength(0.05))
  .force("collide", d3.forceCollide().radius(d => d.radius + 8).strength(0.7))
  .force("cluster", customClusterForce(clusterCenters, 0.15))
  .velocityDecay(0.35)
  .alphaDecay(0.01);
```

---

## Sources

- [D3 Force Simulation Docs](https://d3js.org/d3-force/simulation)
- [D3 Many-Body Force](https://d3js.org/d3-force/many-body)
- [D3 Zoom Docs](https://d3js.org/d3-zoom)
- [D3 Polygon (Hull)](https://d3js.org/d3-polygon)
- [d3-force-cluster (ericsoco)](https://github.com/ericsoco/d3-force-cluster)
- [d3-force-clustering (vasturiano)](https://github.com/vasturiano/d3-force-clustering)
- [force-graph (vasturiano)](https://github.com/vasturiano/force-graph)
- [Visual Cinnamon — Glow Filter](https://www.visualcinnamon.com/2016/06/glow-filter-d3-visualization/)
- [Observable — Clustered Bubbles](https://observablehq.com/@d3/clustered-bubbles)
- [Observable — Force-Directed Graph Component](https://observablehq.com/@d3/force-directed-graph-component)
- [Nadieh Bremer — Custom Cluster Force](https://observablehq.com/@nbremer/custom-cluster-force-layout)
- [D3 In Depth — Force Layout](https://www.d3indepth.com/force-layout/)
- [Medium — Interactive Force Graphs](https://medium.com/ninjaconcept/interactive-dynamic-force-directed-graphs-with-d3-da720c6d7811)
- [D3 Selectable Zoomable Force Graph](https://gist.github.com/pkerpedjiev/f2e6ebb2532dae603de13f0606563f5b)
- [Preventing Label Overlaps in D3](https://observablehq.com/@stuartathompson/preventing-label-overlaps-in-d3)
- [Adding Context Menu to D3 Force Graph](https://gilfink.medium.com/adding-a-context-menu-to-d3-force-graph-def5f197f343)
- [d3-context-menu](https://github.com/patorjk/d3-context-menu)
- [Markers with D3](https://medium.com/@raghothams/markers-with-d3-7b01b8be9efe)
- [Curved Links (Mbostock)](https://gist.github.com/mbostock/4600693)
- [Bezier Curves Force Graph](https://gist.github.com/annaet/6f79d66b7d6e15186b55b02a0c8cdeca)
- [Sankey Particles](https://gist.github.com/emeeks/21f99959d48dd0d0c746)
