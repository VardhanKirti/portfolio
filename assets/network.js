import { profile, projects, skillGroups } from "./profile.js?v=projects-20261221";

const palette = ["#ff594c", "#40a0ff", "#ffb157", "#39d677", "#a183ec", "#f6ce42"];
const center = {name:profile.initials, color:"#f6efdf", kind:"center"};
const nodes = [center];
const edges = [];
const bySkill = new Map();

skillGroups.forEach(({group, items}, index) => {
  const hub = {name:group, color:palette[index], kind:"hub", index};
  nodes.push(hub);
  edges.push([center,hub]);
  items.forEach((name, position) => {
    const node = {name, hub, color:hub.color, kind:"skill", position, count:items.length};
    nodes.push(node);
    bySkill.set(name,node);
    edges.push([hub,node]);
  });
});

const connections = new Set();
for (const project of projects) {
  const tools = project.tags.map(tag=>bySkill.get(tag)).filter(Boolean);
  tools.forEach((tool, index) => {
    const next = tools.slice(index+1).find(other=>other.hub!==tool.hub);
    if (!next) return;
    const key = [tool.name,next.name].sort().join("|");
    if (!connections.has(key)) edges.push([tool,next]);
    connections.add(key);
  });
}

function related(node) {
  if (!node || node===center) return [];
  return projects.filter(project => project.tags.some(tag =>
    tag===node.name || bySkill.get(tag)?.hub===node));
}

function layout(width,height) {
  const compact = width < 640;
  const radius = Math.min(width,height);
  const locations = new Map([[center,[0,0]]]);
  nodes.slice(1).forEach(node=>{
    const hub = node.hub || node;
    const angle = hub.index * Math.PI/3 - Math.PI/2;
    const distance = radius * (compact ? .235 : .24);
    const stretch = compact ? 1 : Math.min(1.65, width/radius);
    const x = Math.cos(angle)*distance*stretch;
    const y = Math.sin(angle)*distance*(compact ? 1.4 : 1);
    if (!node.hub) {
      locations.set(node,[x,y]);
      return;
    }
    const offset = (node.position / (node.count-1) - .5) * 2.65;
    const orbit = radius * (node.count>12 ? .205 : .18);
    const spread = orbit * (node.position%2 ? 1 : .69);
    locations.set(node,[x+Math.cos(angle+offset)*spread*stretch, y+Math.sin(angle+offset)*spread]);
  });
  return locations;
}

export function createNetwork(React) {
  const {createElement:h, useEffect, useRef, useState} = React;
  return function Network() {
    const [focus, select] = useState(null);
    const [hover, highlight] = useState(null);
    const [expanded, expand] = useState(false);
    const [zoom, setZoom] = useState(1);
    const board = useRef(null);
    const canvas = useRef(null);
    const buttons = useRef(new Map());
    const drag = useRef(null);
    const positions = useRef(new Map());
    const view = useRef({zoom:1,x:0,y:0});
    const active = hover || focus;
    const selection = useRef(null);
    selection.current = active;
    const pinned = useRef(null);
    pinned.current = focus;
    const reset = () => {
      positions.current.clear();
      view.current = {zoom:1,x:0,y:0};
      setZoom(1);
      select(null);
      highlight(null);
    };
    const scale = amount=>{
      const next = Math.max(.75,Math.min(2.5,view.current.zoom+amount));
      view.current.zoom = next;
      setZoom(next);
    };
    useEffect(()=>{
      const surface = board.current;
      const ctx = canvas.current.getContext("2d");
      const motion = matchMedia("(prefers-reduced-motion: reduce)");
      let width, height, targets, frame, visible = false;
      const points = new Map();
      function resize(){
        width = surface.clientWidth;
        height = surface.clientHeight;
        const ratio = Math.min(2,devicePixelRatio);
        ctx.canvas.width = width*ratio;
        ctx.canvas.height = height*ratio;
        ctx.setTransform(ratio,0,0,ratio,0,0);
        targets = layout(width,height);
        positions.current.clear();
        view.current.x = view.current.y = 0;
        if (visible) draw(performance.now());
      }
      function draw(time){
        const current = selection.current;
        const camera = view.current;
        const reduced = motion.matches;
        ctx.clearRect(0,0,width,height);
        nodes.forEach((node,index)=>{
          let [tx,ty] = targets.get(node);
          const hub = pinned.current?.hub || pinned.current;
          if (hub && node.hub===hub) {
            const angle = node.position/node.count * Math.PI*2 - Math.PI/2;
            tx = Math.cos(angle)*Math.min(width*.36,height*.48);
            ty = Math.sin(angle)*height*.32;
          } else if (hub && node===hub) {
            tx = 0;
            ty = 0;
          } else if (hub && node===center) {
            tx = -width*.42;
            ty = -height*.35;
          }
          const fixed = positions.current.get(node);
          if (fixed) [tx,ty] = fixed;
          const point = points.get(node) || [0,0];
          const phase = time*.00065 + index*1.9;
          const drift = reduced || node===center || fixed ? 0 : 6;
          const easing = reduced || drag.current?.node===node ? 1 : .085;
          point[0] += (tx + Math.sin(phase)*drift - point[0])*easing;
          point[1] += (ty + Math.cos(phase*.8)*drift - point[1])*easing;
          points.set(node,point);
          const x = width/2 + camera.x + point[0]*camera.zoom;
          const y = height/2 + camera.y + point[1]*camera.zoom;
          const button = buttons.current.get(node);
          button.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%)`;
        });
        for (const [a,b] of edges) {
          const family = pinned.current?.hub || pinned.current;
          if (family && ![center, family].includes(a) && a.hub!==family) continue;
          if (family && b!==family && b.hub!==family) continue;
          const first = points.get(a);
          const second = points.get(b);
          const lit = current && (current===a || current===b || current===b.hub);
          ctx.beginPath();
          ctx.moveTo(width/2+camera.x+first[0]*camera.zoom,height/2+camera.y+first[1]*camera.zoom);
          ctx.lineTo(width/2+camera.x+second[0]*camera.zoom,height/2+camera.y+second[1]*camera.zoom);
          ctx.strokeStyle = b.color;
          ctx.globalAlpha = lit ? .85 : current ? .07 : a===center ? .4 : .24;
          ctx.lineWidth = lit ? 1.8 : 1;
          ctx.stroke();
          if (!reduced && (lit || (!current && a===center))) {
            const progress = (time*.0004 + (b.index ?? b.position)*.16) % 1;
            ctx.beginPath();
            ctx.arc(width/2+camera.x+(first[0]+(second[0]-first[0])*progress)*camera.zoom,
              height/2+camera.y+(first[1]+(second[1]-first[1])*progress)*camera.zoom,2.4,0,Math.PI*2);
            ctx.fillStyle = b.color;
            ctx.globalAlpha = .8;
            ctx.fill();
          }
        }
        ctx.globalAlpha=1;
      }
      function tick(time){
        draw(time);
        frame=requestAnimationFrame(tick);
      }
      const size = new ResizeObserver(resize);
      size.observe(surface);
      const observer = new IntersectionObserver(([entry])=>{
        visible=entry.isIntersecting;
        cancelAnimationFrame(frame);
        if (visible && targets) tick(performance.now());
      });
      observer.observe(surface);
      const wheel = event=>{
        if (!event.ctrlKey && !event.metaKey) return;
        event.preventDefault();
        scale(event.deltaY<0 ? .1 : -.1);
      };
      surface.addEventListener("wheel",wheel,{passive:false});
      return ()=>{
        cancelAnimationFrame(frame);
        observer.disconnect();
        size.disconnect();
        surface.removeEventListener("wheel",wheel);
      };
    },[expanded]);

    function start(event,node){
      if (event.button!==0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      drag.current = {node,x:event.clientX,y:event.clientY,moved:false};
    }
    function move(event){
      const state = drag.current;
      if (!state || state.ended) return;
      const dx = event.clientX-state.x;
      const dy = event.clientY-state.y;
      if (!state.moved && Math.hypot(dx,dy)<5) return;
      state.moved=true;
      const box = board.current.getBoundingClientRect();
      const camera = view.current;
      if (state.node) {
        const x = Math.max(22,Math.min(box.width-22,event.clientX-box.left));
        const y = Math.max(22,Math.min(box.height-22,event.clientY-box.top));
        positions.current.set(state.node,[(x-box.width/2-camera.x)/camera.zoom,(y-box.height/2-camera.y)/camera.zoom]);
      } else {
        camera.x = Math.max(-box.width*.45,Math.min(box.width*.45,camera.x+dx));
        camera.y = Math.max(-box.height*.45,Math.min(box.height*.45,camera.y+dy));
      }
      state.x=event.clientX;
      state.y=event.clientY;
    }
    const open = node=>{
      if (node===center) return reset();
      const hub = node.hub || node;
      if (hub!==(focus?.hub || focus)) {
        positions.current.clear();
        view.current = {zoom:1,x:0,y:0};
        setZoom(1);
      }
      select(focus===node ? null : node);
      highlight(null);
    };
    const links = related(active);
    const graph = h("div",{className:"kv-network"},
      h("div",{className:"kv-network-tools"},
        h("button",{onClick:()=>scale(-.2),"aria-label":"Zoom out"},"−"),
        h("button",{onClick:reset,title:"Reset graph"},Math.round(zoom*100)+"%"),
        h("button",{onClick:()=>scale(.2),"aria-label":"Zoom in"},"+"),
        h("button",{onClick:()=>expand(!expanded)},expanded ? "Collapse ↙" : "Expand ↗")),
      h("div",{ref:board,className:"kv-orbit","data-focus":!!focus,onPointerMove:move,
        onPointerDown:event=>{if (!event.target.closest("button")) start(event,null);},
        onPointerUp:()=>{if (drag.current) drag.current.ended=true;},
        onPointerCancel:()=>{drag.current=null;},
        onLostPointerCapture:()=>{if (drag.current) drag.current.ended=true;},
        onKeyDown:event=>{if(event.key==="Escape" && !expanded) reset();}},
        h("canvas",{ref:canvas,"aria-hidden":true}),
        nodes.map(node=>{
          const selected = !!active && (node===active || node.hub===active || active.hub===node);
          const family = focus?.hub || focus;
          const hidden = !!family && node!==center && node!==family && node.hub!==family;
          const name = node===center ? "Reset graph" : node.name;
          return h("button",{key:node.name,ref:element=>buttons.current.set(node,element),
            className:"kv-node kv-"+node.kind,style:{"--node":node.color},
            "aria-label":name,"aria-pressed":node===focus,"data-lit":selected,
            "data-hidden":hidden,tabIndex:hidden ? -1 : 0,
            "data-dim":!!active && !selected && node!==center,
            onPointerDown:event=>start(event,node),
            onPointerEnter:()=>{if (!focus && node!==center) highlight(node);},
            onPointerLeave:()=>highlight(null),
            onFocus:()=>{if (!focus && node!==center) highlight(node);},
            onBlur:()=>highlight(null),
            onClick:event=>{
              if (!event.detail || !drag.current?.moved) open(node);
              drag.current=null;
            }}, node===center ? node.name : h("span",null,node.name));
        })),
      h("div",{className:"kv-network-info","aria-live":"polite"},
        h("strong",{style:{color:active?.color}},active?.name || "Explore the network"),
        active?.hub && h("span",null,active.hub.name),
        links.map(project=>h("a",{key:project.name,href:"#"+project.name.toLowerCase().replaceAll(" ","-"),
          onClick:()=>expand(false)},project.name+" ↗")),
        focus && h("button",{onClick:reset},"Clear focus")));
    return expanded ? h(Expanded,{close:()=>expand(false)},graph) : graph;
  };

  function Expanded({close,children}){
    const dialog = useRef(null);
    useEffect(()=>{
      const element = dialog.current;
      element.showModal();
      return ()=>element.close();
    },[]);
    return h("dialog",{ref:dialog,className:"kv-expanded","aria-label":"Skills graph",onCancel:close},children);
  }
}
