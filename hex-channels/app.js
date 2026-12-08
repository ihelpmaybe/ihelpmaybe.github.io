/* Hex Channels. Channel avatars packed as hexagons. */
(function () {
  const SIZE = [20, 60];
  const MAX = 120;
  const PAD = 6;
  const SQRT3_2 = Math.sin(Math.PI / 3);

  const field = document.getElementById("field");
  const stage = document.getElementById("stage");
  const statusEl = document.getElementById("status");
  const chainEl = document.getElementById("chain");
  const qEl = document.getElementById("q");
  const dot = document.getElementById("dot");
  const drawer = document.getElementById("drawer");
  const backdrop = document.getElementById("backdrop");
  const chainList = document.getElementById("chainList");

  if (!window.d3) {
    statusEl.textContent = "The layout library didn’t load.";
    return;
  }

  const svg = d3.select(field);
  const root = svg.append("g").attr("id", "nodes");
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let allChannels = [];
  let channels = [];
  let shown = [];
  let sim = null;
  let nodeSel = root.selectAll("g.node");
  let query = "";
  let hoverText = "";
  let searchTimer = 0;
  let chains = [];

  function setStatus(text) {
    statusEl.textContent = text;
  }

  function size() {
    return {
      w: stage.clientWidth || 800,
      h: stage.clientHeight || 600,
    };
  }

  function ts(v) {
    if (typeof v === "number" && Number.isFinite(v)) return v;
    if (v == null || v === "") return 0;
    const n = Number(v);
    if (Number.isFinite(n) && n > 1e9) return n;
    const d = Date.parse(String(v));
    return Number.isFinite(d) ? Math.floor(d / 1000) : 0;
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function hexPoints(r) {
    let s = "";
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i;
      const x = r * Math.cos(a);
      const y = r * Math.sin(a);
      s += (i ? " " : "") + x.toFixed(2) + "," + y.toFixed(2);
    }
    return s;
  }

  function hue(id) {
    let h = 0;
    const s = String(id || "");
    for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) % 360;
    return h;
  }

  function badge(d) {
    const now = Math.floor(Date.now() / 1000);
    if (d.is_livestream === "live") {
      const twitch = d.platform === "twitch";
      return {
        text: "LIVE NOW",
        band: twitch ? "rgba(169,112,255,0.75)" : "rgba(255,0,0,0.75)",
        stroke: twitch ? "#a970ff" : "#ff2a2a",
        ring: true,
        dur: "15s",
        fill: "#fff",
      };
    }
    if (d.is_livestream === "upcoming") {
      const start = Number(d.livestream_start_time) || 0;
      const e = start - now;
      let text = "STARTING";
      let stroke = "#3ddc5a";
      let band = "rgba(61,220,90,0.75)";
      let fill = "#fff";
      if (e > 0) {
        stroke = "orange";
        band = "rgba(255,165,0,0.75)";
        fill = "#222";
        if (e < 60) text = e + "s";
        else if (e < 3600) text = Math.floor(e / 60) + "m";
        else if (e < 86400) {
          text = Math.floor(e / 3600) + "h " + Math.floor((e % 3600) / 60) + "m";
        } else text = Math.floor(e / 86400) + "d";
      }
      return { text: text, band: band, stroke: stroke, ring: true, dur: "20s", fill: fill };
    }
    return { text: "", band: "transparent", stroke: "#fff", ring: false, dur: "15s", fill: "#222" };
  }

  function ago(published) {
    const t = ts(published);
    if (!t) return "";
    const sec = Math.floor(Date.now() / 1000) - t;
    if (sec < 60) return "just now";
    if (sec < 3600) return Math.floor(sec / 60) + "m ago";
    if (sec < 86400) {
      return Math.floor(sec / 3600) + "h " + Math.floor((sec % 3600) / 60) + "m ago";
    }
    const days = Math.floor(sec / 86400);
    return days === 1 ? "1 day ago" : days + " days ago";
  }

  function hoverLine(d) {
    const subs = (Number(d.subscriberCount) || 0).toLocaleString() + " subs";
    if (d.is_livestream === "live") {
      return d.title + " · LIVE · " + (d.livestream_video_title || "Live stream") + " · " + subs;
    }
    if (d.is_livestream === "upcoming") {
      const when = badge(d).text;
      const title = d.livestream_video_title ? " · " + d.livestream_video_title : "";
      return d.title + " · " + when + title + " · " + subs;
    }
    const when = ago(d.latest_video_published_date);
    const title = d.latest_video_title ? " · " + d.latest_video_title : "";
    return d.title + " · " + subs + (when ? " · " + when : "") + title;
  }

  function baseStatus() {
    const network = chainEl.value || "All";
    if (query.trim()) {
      if (!shown.length) return "No channels match · try another search";
      return shown.length + " match" + (shown.length === 1 ? "" : "es");
    }
    const name = network === "All" ? "All chains" : network;
    return "Hex Channels · " + name + " · read-only";
  }

  function showStatus() {
    setStatus(hoverText || baseStatus());
  }

  function pick(all, w, h, q) {
    let pool = all;
    const needle = q.trim().toLowerCase();
    if (needle) {
      pool = all.filter(function (c) {
        return (
          (c.title || "").toLowerCase().includes(needle) ||
          (c.latest_video_title || "").toLowerCase().includes(needle) ||
          (c.livestream_video_title || "").toLowerCase().includes(needle)
        );
      });
    }
    const now = Date.now() / 1000;
    const live = [];
    const upcoming = [];
    const rest = [];
    pool.forEach(function (c) {
      if (c.is_livestream === "live") live.push(c);
      else if (c.is_livestream === "upcoming" && (Number(c.livestream_start_time) || 0) > now) upcoming.push(c);
      else rest.push(c);
    });
    rest.sort(function (a, b) {
      return ts(b.latest_video_published_date) - ts(a.latest_video_published_date);
    });
    const pitch = 48;
    const fit = Math.max(0, Math.floor((0.9 * w * h) / (pitch * pitch)));
    const room = needle ? MAX : Math.min(MAX, live.length + upcoming.length + fit);
    return live.concat(upcoming, rest).slice(0, Math.max(room, Math.min(MAX, live.length + upcoming.length)));
  }

  function radii(nodes) {
    const max = d3.max(nodes, function (d) { return Number(d.subscriberCount) || 0; }) || 1;
    const scale = d3.scaleSqrt().domain([0, max]).range(SIZE);
    nodes.forEach(function (d) {
      let r = scale(Number(d.subscriberCount) || 0);
      if (d.is_livestream === "live") r = r === SIZE[1] ? r : SIZE[1] * 0.9;
      else if (d.is_livestream === "upcoming") r = SIZE[1] * 0.7;
      d.r = Math.max(8, r);
    });
  }

  function paintBadge(g, d) {
    const b = badge(d);
    const r = d.r;
    const bottom = r * SQRT3_2;
    const bandY = r * 0.32;
    const bandH = Math.max(0, bottom - bandY);
    const textY = bandY + bandH * 0.42;
    g.select("polygon.body")
      .attr("stroke", b.stroke)
      .attr("stroke-width", b.ring ? 4 : 3);
    g.select("rect.band")
      .attr("x", -r)
      .attr("y", bandY)
      .attr("width", r * 2)
      .attr("height", bandH)
      .attr("fill", b.text ? b.band : "transparent");
    g.select("text.badge")
      .attr("y", textY)
      .attr("fill", b.fill)
      .attr("font-size", Math.max(10, Math.min(13, r * 0.24)))
      .text(b.text);
    const ringR = r + 9;
    const dash = ((6 * ringR) / 28).toFixed(2);
    g.select("polygon.ring")
      .attr("points", hexPoints(ringR))
      .attr("stroke", b.stroke)
      .attr("stroke-dasharray", dash + " " + dash)
      .attr("display", b.ring ? null : "none");
    g.select("polygon.ring animateTransform").attr("dur", b.dur);
  }

  function openChannel(d) {
    let url;
    if (d.platform === "twitch" && d.twitch_login) {
      url = "https://www.twitch.tv/" + encodeURIComponent(d.twitch_login);
    } else if (
      (d.is_livestream === "live" || d.is_livestream === "upcoming") &&
      d.livestream_video_id
    ) {
      url = "https://www.youtube.com/watch?v=" + encodeURIComponent(d.livestream_video_id);
    } else if (d.latest_video_id) {
      url = "https://www.youtube.com/watch?v=" + encodeURIComponent(d.latest_video_id);
    } else {
      url = "https://www.youtube.com/channel/" + encodeURIComponent(d.channel_id);
    }
    window.open(url, "_blank", "noopener,noreferrer");
  }

  const drag = d3
    .drag()
    .on("start", function (event, d) {
      d._md = 0;
      d.fx = d.x;
      d.fy = d.y;
    })
    .on("drag", function (event, d) {
      d._md += Math.hypot(event.dx, event.dy);
      d.fx = event.x;
      d.fy = event.y;
    })
    .on("end", function (event, d) {
      d.fx = null;
      d.fy = null;
      if (d._md < 4) openChannel(d);
    });

  function draw(nodes) {
    const sel = root.selectAll("g.node").data(nodes, function (d) { return d.channel_id; });
    sel.exit().remove();
    const enter = sel.enter().append("g").attr("class", "node").call(drag);
    enter.append("polygon").attr("class", "body").attr("stroke-linejoin", "miter");
    enter.append("clipPath").attr("clipPathUnits", "userSpaceOnUse").append("polygon");
    const pic = enter.append("g").attr("class", "pic");
    pic.append("image").attr("preserveAspectRatio", "xMidYMid slice");
    pic.append("rect").attr("class", "band");
    pic.append("text").attr("class", "badge").attr("x", 0);
    const ring = enter
      .append("polygon")
      .attr("class", "ring")
      .attr("fill", "none")
      .attr("stroke-width", 4)
      .attr("stroke-linejoin", "miter");
    if (!calm) {
      ring
        .append("animateTransform")
        .attr("attributeName", "transform")
        .attr("type", "rotate")
        .attr("from", "0")
        .attr("to", "360")
        .attr("dur", "15s")
        .attr("repeatCount", "indefinite");
    }
    enter.append("title");

    nodeSel = enter.merge(sel);
    nodeSel.each(function (d) {
      const g = d3.select(this);
      const id = "hx-" + d.channel_id;
      const pts = hexPoints(d.r);
      g.select("clipPath").attr("id", id).select("polygon").attr("points", pts);
      g.select("polygon.body")
        .attr("points", pts)
        .attr("fill", "hsl(" + hue(d.channel_id) + " 42% 24%)");
      g.select("g.pic").attr("clip-path", "url(#" + id + ")");
      g.select("image")
        .attr("href", d.avatar_url || d.profile_image_url || "")
        .attr("x", -d.r)
        .attr("y", -d.r)
        .attr("width", d.r * 2)
        .attr("height", d.r * 2);
      g.select("title").text(d.title || "");
      paintBadge(g, d);
    });
    nodeSel
      .on("mouseenter", function (event, d) {
        hoverText = hoverLine(d);
        showStatus();
      })
      .on("mouseleave", function () {
        hoverText = "";
        showStatus();
      });
  }

  function wander(strength, every) {
    let nodes = [];
    let n = 0;
    function force() {
      if (++n % every !== 0) return;
      for (let i = 0; i < nodes.length; i++) {
        nodes[i].vx += (Math.random() - 0.5) * strength;
        nodes[i].vy += (Math.random() - 0.5) * strength;
      }
    }
    force.initialize = function (arr) { nodes = arr; };
    return force;
  }

  function pull(box) {
    const aspect = box.w / Math.max(1, box.h);
    return {
      x: 0.0055 / Math.sqrt(Math.max(0.75, aspect)),
      y: 0.0055 * Math.sqrt(Math.max(0.75, aspect)),
    };
  }

  function ticked() {
    nodeSel.attr("transform", function (d) {
      return "translate(" + d.x + "," + d.y + ")";
    });
  }

  function layout(nodes) {
    const box = size();
    svg.attr("viewBox", "0 0 " + box.w + " " + box.h);
    const prev = new Map((sim ? sim.nodes() : []).map(function (d) { return [d.channel_id, d]; }));
    radii(nodes);
    const cols = Math.max(1, Math.ceil(Math.sqrt(nodes.length)));
    nodes.forEach(function (d, i) {
      const old = prev.get(d.channel_id);
      if (old && Number.isFinite(old.x)) {
        d.x = old.x;
        d.y = old.y;
        d.vx = old.vx || 0;
        d.vy = old.vy || 0;
      } else {
        const col = i % cols;
        const row = Math.floor(i / cols);
        d.x = box.w / 2 + (col - cols / 2) * 28;
        d.y = box.h / 2 + (row - cols / 2) * 28;
      }
    });
    if (sim) sim.stop();
    const p = pull(box);
    sim = d3
      .forceSimulation(nodes)
      .force(
        "collision",
        d3.forceCollide().radius(function (d) { return d.r + PAD; }).strength(1).iterations(4)
      )
      .force("x", d3.forceX(box.w / 2).strength(calm ? 0.02 : p.x))
      .force("y", d3.forceY(box.h / 2).strength(calm ? 0.02 : p.y))
      .alpha(1)
      .alphaDecay(0)
      .alphaTarget(0.12)
      .velocityDecay(calm ? 0.5 : 0.28)
      .on("tick", ticked);
    if (!calm) sim.force("wander", wander(0.08, 20));
    draw(nodes);
  }

  function apply() {
    const box = size();
    svg.attr("viewBox", "0 0 " + box.w + " " + box.h);
    const next = pick(channels, box.w, box.h, query).map(function (c) { return Object.assign({}, c); });
    const same =
      shown.length === next.length &&
      shown.every(function (d, i) { return d.channel_id === next[i].channel_id; });
    if (same && sim) {
      const byId = new Map(shown.map(function (d) { return [d.channel_id, d]; }));
      next.forEach(function (n) {
        const old = byId.get(n.channel_id);
        if (!old) return;
        old.is_livestream = n.is_livestream;
        old.livestream_video_id = n.livestream_video_id;
        old.livestream_video_title = n.livestream_video_title;
        old.livestream_start_time = n.livestream_start_time;
        old.latest_video_id = n.latest_video_id;
        old.latest_video_title = n.latest_video_title;
        old.latest_video_published_date = n.latest_video_published_date;
        old.subscriberCount = n.subscriberCount;
        old.avatar_url = n.avatar_url;
        old.title = n.title;
        old.platform = n.platform;
        old.twitch_login = n.twitch_login;
      });
      const p = pull(box);
      sim.force("x", d3.forceX(box.w / 2).strength(calm ? 0.02 : p.x));
      sim.force("y", d3.forceY(box.h / 2).strength(calm ? 0.02 : p.y));
      nodeSel.each(function (d) { paintBadge(d3.select(this), d); });
      showStatus();
      return;
    }
    shown = next;
    layout(shown);
    showStatus();
  }

  function renderChains() {
    const options = ['<option value="All">All Chains</option>'];
    const buttons = [
      '<button type="button" data-chain="All"><span class="name">All Chains</span></button>',
    ];
    chains.forEach(function (c) {
      options.push('<option value="' + esc(c.name) + '">' + esc(c.name) + "</option>");
      buttons.push(
        '<button type="button" data-chain="' + esc(c.name) + '"><span class="name">' +
          esc(c.name) + '</span><span class="n">' + c.value + "</span></button>"
      );
    });
    const current = chainEl.value || "All";
    chainEl.innerHTML = options.join("");
    chainEl.value = current;
    chainList.innerHTML = buttons.join("");
    markActiveChain();
  }

  function markActiveChain() {
    const current = chainEl.value || "All";
    chainList.querySelectorAll("button").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-chain") === current);
    });
  }

  function openDrawer() {
    drawer.hidden = false;
    backdrop.hidden = false;
  }
  function closeDrawer() {
    drawer.hidden = true;
    backdrop.hidden = true;
  }

  function selectNetwork() {
    const network = chainEl.value || "All";
    if (network === "All") channels = allChannels.slice();
    else {
      const want = network.toLowerCase();
      channels = allChannels.filter(function (c) {
        return (c.networks || []).some(function (n) { return String(n).toLowerCase() === want; });
      });
    }
    apply();
  }

  async function load() {
    if (!allChannels.length) setStatus("Loading channels…");
    dot.className = "dot";
    try {
      const listRes = await fetch("data/channels.json");
      const chainRes = await fetch("data/chains.json");
      if (!listRes.ok || !chainRes.ok) throw new Error("missing list");
      const list = await listRes.json();
      const chainFile = await chainRes.json();
      if (!Array.isArray(list)) throw new Error("bad list");
      allChannels = list;
      chains = (chainFile.blockchains || [])
        .filter(function (c) { return c && c.value > 0 && c.name; })
        .sort(function (a, b) { return b.value - a.value; });
      renderChains();
      dot.className = "dot ok";
      dot.title = "Channel list saved 30 Nov 2026";
      selectNetwork();
    } catch (err) {
      dot.className = "dot bad";
      setStatus("Couldn’t load the channel list.");
    }
  }

  document.getElementById("menu").addEventListener("click", openDrawer);
  backdrop.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeDrawer();
  });
  chainEl.addEventListener("change", function () {
    markActiveChain();
    selectNetwork();
  });
  chainList.addEventListener("click", function (e) {
    const btn = e.target.closest("button");
    if (!btn) return;
    chainEl.value = btn.getAttribute("data-chain");
    markActiveChain();
    closeDrawer();
    selectNetwork();
  });
  qEl.addEventListener("input", function () {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () {
      query = qEl.value || "";
      apply();
    }, 300);
  });

  new ResizeObserver(function () {
    if (channels.length) apply();
  }).observe(stage);

  setInterval(function () {
    if (!nodeSel) return;
    nodeSel.each(function (d) {
      const g = d3.select(this);
      const next = badge(d).text;
      if (g.select("text.badge").text() !== next) paintBadge(g, d);
    });
  }, 1000);

  load();
})();
