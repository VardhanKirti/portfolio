import { createNetwork } from "./network.js?v=3";
import { profile, projects, background } from "./profile.js?v=projects-20261221";
import { themes, formatLocalTime, observeLocalTime } from "./daylight.js?v=theme-clock-2";

const scenes = Object.values(themes);
const chapters = ["Experience", ...background.map(item => item.title), "Work", "Skills", "Contact"];
const idFor = label => label.toLowerCase();
const projectId = project => idFor(project.name).replaceAll(" ", "-");
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function createValley(React) {
  const { createElement: h, useEffect, useRef, useState } = React;

  function Pointer() {
    const ref = useRef(null);
    useEffect(() => {
      const pointer = ref.current;
      let frame, x, y, trailX, trailY;
      function follow() {
        trailX += (x - trailX) * .19;
        trailY += (y - trailY) * .19;
        pointer.lastChild.style.transform = `translate3d(${trailX}px,${trailY}px,0)`;
        frame = Math.hypot(trailX - x, trailY - y) > .3 ? requestAnimationFrame(follow) : null;
      }
      function move(event) {
        if (event.pointerType !== "mouse") return;
        x = event.clientX;
        y = event.clientY;
        if (!pointer.dataset.visible) {
          trailX = x;
          trailY = y;
        }
        pointer.dataset.visible = "yes";
        pointer.dataset.hover = String(!!event.target.closest("button,a,[data-grab]"));
        pointer.firstChild.style.transform = `translate3d(${x}px,${y}px,0)`;
        if (!frame) frame = requestAnimationFrame(follow);
      }
      const pulse = event=>{
        if (event.pointerType !== "mouse") return;
        pointer.firstChild.animate([
          {scale:"1",opacity:1},{scale:"4",opacity:.3},{scale:"1",opacity:1}
        ],{duration:350,easing:"ease-out"});
      };
      const hide = () => delete pointer.dataset.visible;
      window.addEventListener("pointerdown",pulse);
      window.addEventListener("pointermove", move);
      document.documentElement.addEventListener("pointerleave", hide);
      window.addEventListener("blur", hide);
      return () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("pointerdown",pulse);
        window.removeEventListener("pointermove", move);
        document.documentElement.removeEventListener("pointerleave", hide);
        window.removeEventListener("blur", hide);
      };
    }, []);
    return h("div", {ref, className:"kv-pointer", "aria-hidden":true}, h("i"), h("i"));
  }

  function Modal({title, close, children, wide, onKeyDown}) {
    const ref = useRef(null);
    useEffect(() => {
      const dialog = ref.current;
      dialog.showModal();
      dialog.querySelector("input")?.focus();
      return () => dialog.close();
    }, []);
    return h("dialog", {ref, className: wide ? "kv-modal kv-wide" : "kv-modal",
      "aria-label":title, onCancel:close, onKeyDown, onClick:event => {
        if (event.target === ref.current) close();
      }},
      h("div", {className:"kv-panel"},
        h("div", {className:"kv-bar"}, h("strong", null, title),
          h("button", {"aria-label":"Close", onClick:close}, "×")), children));
  }

  function Navigation({theme, manual, select}) {
    const [active, setActive] = useState("top");
    const [scrolled, setScrolled] = useState(false);
    const [menu, setMenu] = useState("");
    const [query, search] = useState("");
    const [time, setTime] = useState(formatLocalTime);
    const progress = useRef(null);
    const activeSection = useRef("top");
    const close = () => { setMenu(""); search(""); };
    useEffect(() => observeLocalTime(setTime), []);
    useEffect(() => {
      const sections = chapters.map(label => document.getElementById(idFor(label)));
      const update = () => {
        const range = document.documentElement.scrollHeight - innerHeight;
        const fraction = Math.min(1, scrollY / Math.max(1, range));
        setScrolled(scrollY > 40);
        progress.current.style.transform = `scaleX(${fraction})`;
        const current = sections.filter(section => section.getBoundingClientRect().top < Math.max(140, innerHeight * .35)).pop();
        activeSection.current = fraction >= .999 ? "contact" : current?.id || "top";
        setActive(activeSection.current);
      };
      function shortcut(event) {
        if (!document.querySelector("dialog[open]") && !event.ctrlKey && !event.metaKey && !event.altKey &&
            ["[","]"].includes(event.key)) {
          const index = sections.findIndex(section=>section.id===activeSection.current);
          const next = event.key==="]" ? sections[index+1] : sections[index-1] || document.getElementById("top");
          if (next) {
            event.preventDefault();
            next.scrollIntoView();
          }
        }
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
          event.preventDefault();
          if (!document.querySelector("dialog[open]") || menu) {
            if (menu) close();
            else setMenu("Explore");
          }
        }
      }
      const observer = new ResizeObserver(update);
      observer.observe(document.body);
      window.addEventListener("scroll", update, {passive:true});
      window.addEventListener("keydown", shortcut);
      return () => {
        observer.disconnect();
        window.removeEventListener("scroll", update);
        window.removeEventListener("keydown", shortcut);
      };
    }, [menu]);
    useEffect(()=>{
      if (reduced() || !matchMedia("(pointer:fine)").matches) return;
      const section = document.getElementById("top");
      const art = section.querySelector("img:last-of-type");
      if (!art) return;
      function sway(event) {
        const x = (event.clientX / section.clientWidth - .5)*-18;
        const y = (event.clientY / section.clientHeight - .5)*-12;
        art.style.translate = x+"px "+y+"px";
      }
      const reset = ()=>{art.style.translate = "";};
      section.addEventListener("pointermove",sway);
      section.addEventListener("pointerleave",reset);
      return ()=>{
        section.removeEventListener("pointermove",sway);
        section.removeEventListener("pointerleave",reset);
        reset();
      };
    },[theme]);
    const destinations = [
      ...["Home", ...chapters].map(label => [label, label === "Home" ? "#top" : "#" + idFor(label)]),
      ...projects.map(project => [project.name, "#" + projectId(project)]),
      ["Resume", profile.resumeUrl], ["Email", "mailto:" + profile.email],
      ["GitHub", "https://github.com/" + profile.githubUsername], ["LinkedIn", profile.linkedin]
    ];
    const matches = destinations.filter(([name]) => idFor(name).includes(query.trim().toLowerCase()));
    if (menu === "Navigation") {
      const resume = matches.findIndex(([name]) => name === "Resume");
      matches.splice(1, 0, ...matches.splice(resume, 1));
    }
    const link = ([name, href]) => h("a", {key:name, href, onClick:close,
      download: name === "Resume" ? true : undefined, "aria-current":href === "#" + active ? "location" : undefined},
      name, h("span", {"aria-hidden":true}, href.startsWith("#") ? "↓" : "↗"));
    const primary = ["Experience","Work","Skills","Contact"];
    return h(React.Fragment, null,
      h("div", {className:"kv-nav", "data-scrolled":scrolled},
        h("a", {href:"#top", className:"kv-brand", "aria-label":"Home"}, profile.initials),
        h("nav", {"aria-label":"Main"}, primary.map(name => {
          const selected = name === "Experience" ? chapters.slice(0,4).map(idFor).includes(active) : active === idFor(name);
          return h("a", {key:name, href:"#"+idFor(name), "aria-current":selected ? "location" : undefined}, name);
        })),
        h("div", {className:"kv-actions"},
          scrolled && h("button", {className:"kv-scene", onClick:()=>setMenu("Landscape"), "aria-label":"Choose landscape",title:"Choose landscape"},
            h("span", null, theme.title), h("time", null, time), "⌄"),
          h("button", {onClick:()=>setMenu("Explore"), className:"kv-search", "aria-label":"Explore portfolio",title:"Explore portfolio"},
            h("i", {"aria-hidden":true}), h("kbd", null, /Mac/.test(navigator.platform) ? "⌘ K" : "Ctrl K")),
          h("a", {className:"kv-pill", href:profile.resumeUrl, download:true}, "Resume ↓"),
          h("button", {className:"kv-mobile", onClick:()=>setMenu("Navigation"), "aria-label":"Open navigation"}, "☰")),
        h("div", {ref:progress, className:"kv-progress"})),
      !scrolled && h("button", {className:"daylight-status kv-status",onClick:()=>setMenu("Landscape"),
        "aria-label":"Choose landscape",title:"Choose landscape"},
        manual ? "Selected landscape: " : "The theme is set to ",
        h("strong",null,theme.title),manual ? "" : " for the "+theme.name+".",
        h("time",{dateTime:time},time)),
      h("aside", {className:"kv-rail", "aria-label":"Page sections"},
        chapters.map(label=>h("a", {key:label, href:"#"+idFor(label), "aria-current":active === idFor(label) ? "location":undefined}, label))),
      menu && h(Modal, {title:menu, close},
        menu === "Landscape" ? h(React.Fragment,null,
          h("button", {className:"kv-auto", "aria-pressed":!manual, onClick:()=>{select(null);close();}}, "Follow local time · "+time),
          h("div", {className:"kv-scenes"}, scenes.map(scene=>h("button", {key:scene.name,
            "aria-pressed":manual && scene.name === theme.name, onClick:()=>{select(scene);close();}},
            h("img",{src:scene.image,alt:""}), scene.title))))
        : h(React.Fragment, null,
          menu === "Explore" && h("input",{autoFocus:true,autoComplete:"off",type:"search",placeholder:"Find a section or project", "aria-label":"Find a section or project",
            value:query,onChange:event=>search(event.target.value),onKeyDown:event=>{
              const results = event.currentTarget.nextSibling;
              if (event.key === "Enter") results.querySelector("a")?.click();
              if (event.key === "ArrowDown") {
                event.preventDefault();
                results.querySelector("a")?.focus();
              }
            }}),
          h("div",{className:"kv-list",onKeyDown:event=>{
            if (!["ArrowDown","ArrowUp"].includes(event.key)) return;
            event.preventDefault();
            const next = event.key==="ArrowDown" ? event.target.nextElementSibling : event.target.previousElementSibling;
            (next || event.currentTarget.previousElementSibling)?.focus();
          }}, matches.length ? matches.map(link) : "No matching destinations"),
          menu==="Explore" && h("small",{className:"kv-shortcuts"},"[  ]  Previous / next section · ↑ ↓  Browse results"))),
      scrolled && h("a",{className:"kv-return",href:"#top","aria-label":"Back to top",title:"Back to top"},"↑"),
      h(Pointer));
  }

  function ProjectIndex() {
    return h("nav", {className:"kv-index", "aria-label":"Project index"},
      projects.map(project => h("a", {key:project.name,href:"#"+projectId(project)},
        h("img",{src:project.image,alt:"",loading:"lazy"}),
        h("span",null,project.name),h("span",{"aria-hidden":true},"↓"))));
  }

  function ProjectPreview({project}) {
    const [index, setIndex] = useState(null);
    const current = projects[index];
    const step = delta => setIndex((index + delta + projects.length) % projects.length);
    return h(React.Fragment,null,
      h("button",{className:"kv-preview",onClick:()=>setIndex(projects.indexOf(project)), "aria-label":"Preview "+project.name},
        h("img",{src:project.image,alt:project.imageAlt,loading:"lazy"}), h("span",null,"Expand ↗")),
      current && h(Modal,{wide:true,title:current.name,close:()=>setIndex(null),
        onKeyDown:event=>{
          if(event.key==="ArrowLeft") step(-1);
          if(event.key==="ArrowRight") step(1);
        }},
        h("div",null,
        h("img",{className:"kv-screen",src:current.image,alt:current.imageAlt}),
        h("div",{className:"kv-bar"},
          h("button",{onClick:()=>step(-1)},"← Previous"),
          h("a",{href:current.live,target:"_blank",rel:"noopener noreferrer"},"Open live ↗"),
          h("button",{onClick:()=>step(1)},"Next →")))));
  }

  const Network = createNetwork(React);

  function Skills({heading,list}) {
    const [map, toggle] = useState(false);
    return h("section",{id:"skills"},
      heading,
      h("div",{className:"kv-bar kv-toggle"},
        h("button",{"aria-pressed":!map,onClick:()=>toggle(false)},"Stack"),
        h("button",{"aria-pressed":map,onClick:()=>toggle(true)},"Graph")),
      h("div",{hidden:map},list),
      map && h(React.Fragment,null,h("p",null,"Select a node to focus. Drag to rearrange, or use Ctrl + scroll to zoom."),h(Network)));
  }

  function Intro() {
    const [visible, show] = useState(!location.hash && !reduced());
    useEffect(()=>{
      if (!visible) return;
      const timeout = setTimeout(()=>show(false),1350);
      const skip = ()=>show(false);
      window.addEventListener("keydown",skip);
      window.addEventListener("wheel",skip);
      return ()=>{
        clearTimeout(timeout);
        window.removeEventListener("keydown",skip);
        window.removeEventListener("wheel",skip);
      };
    },[visible]);
    return visible && h("button",{className:"kv-intro",onClick:()=>show(false),"aria-label":"Skip introduction"},
      h("em",null,profile.initials),h("span",null,"Skip"));
  }

  return {Navigation, ProjectIndex, ProjectPreview, Skills, Intro};
}
