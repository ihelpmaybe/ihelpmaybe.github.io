/**
 * Hex Clout — Learn, Support, Settings views.
 */
(() => {
  const views = {};
  function escapeHtmlLocal(value) {
    const s = value == null ? "" : String(value);
    return s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  const esc = (v) => (window.HexCloutFormat?.escapeHtml || escapeHtmlLocal)(v);

  const Learn = () => window.HexCloutLearn;
  const Support = () => window.HexCloutSupport;
  const Wallet = () => window.HexCloutWallet;

  views.learn = function learn(ctx) {
    const { root, S } = ctx;
    const learnApi = Learn();
    const listed = learnApi?.listArticles?.();
    const pack = listed?.length
      ? listed
      : S().learn.map((l) => ({ ...l, sections: [{ h: "Overview", body: l.blurb }] }));
    root.innerHTML = `
        <div class="page-head"><div><h1 class="page-title">Learn</h1><p class="page-lede">Pick a card · the read opens beside it on a wide desk</p></div></div>
        <div class="learn-layout">
          <div class="grid-auto learn-cards">
          ${pack
            .map(
              (l) => `<button type="button" class="card card-interactive" style="text-align:left;" data-learn="${esc(l.id)}" aria-pressed="false">
              <div class="label">${esc(l.mins)} min</div>
              <div style="font-family:'Russo One';font-size:1.15rem;margin:0.35rem 0;">${esc(l.title)}</div>
              <div style="color:var(--text-muted);font-size:0.9rem;">${esc(l.blurb || l.sections?.[0]?.body?.slice(0, 110) || "")}</div>
            </button>`
            )
            .join("")}
          </div>
          <div class="card learn-detail" id="learn-detail" tabindex="-1">
            <div class="section-title" style="margin-top:0;">Pick a card</div>
            <p style="margin:0;color:var(--text-2);">The article opens in this panel.</p>
          </div>
        </div>`;
    root.querySelectorAll("[data-learn]").forEach((btn) => {
      btn.onclick = () => {
        const item =
          learnApi?.getArticle?.(btn.dataset.learn) ||
          pack.find((x) => x.id === btn.dataset.learn) ||
          S().learn.find((x) => x.id === btn.dataset.learn);
        if (!item) return;
        const sections = item.sections
          ? item.sections
              .map(
                (sec) => `<div style="margin-top:0.85rem;"><div style="font-weight:700;margin-bottom:0.3rem;">${esc(sec.h)}</div>
                  <p style="margin:0;color:var(--text-2);line-height:1.55;">${esc(sec.body)}</p></div>`
              )
              .join("")
          : `<p style="margin:0;color:var(--text-2);line-height:1.55;">${esc(item.blurb || "")}</p>`;
        const detail = root.querySelector("#learn-detail");
        detail.innerHTML = `
            <div class="section-title" style="margin-top:0;">${esc(item.title)}</div>
            ${sections}`;
        root.querySelectorAll("[data-learn]").forEach((b) => {
          const on = b === btn;
          b.classList.toggle("is-on", on);
          b.setAttribute("aria-pressed", on ? "true" : "false");
        });
        const narrow = window.matchMedia("(max-width: 900px)").matches;
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        detail.focus({ preventScroll: true });
        detail.scrollIntoView({
          behavior: reduce ? "auto" : "smooth",
          block: narrow ? "start" : "nearest",
        });
      };
    });
  };

  views.support = function support(ctx) {
    const { root, S, show } = ctx;
    const supportApi = Support();
    const listedFaqs = supportApi?.listFaqs?.();
    const faqs = listedFaqs?.length ? listedFaqs : S().support;
    const disclaimer =
      supportApi?.getDisclaimer?.() || "Unofficial educational desk. Not financial advice.";
    root.innerHTML = `
        <div class="page-head"><div><h1 class="page-title">Support</h1><p class="page-lede">FAQ · honest product model</p></div></div>
        <div class="grid-2">
          <div class="list">
            ${faqs
              .map(
                (s) => `<div class="card"><div style="font-weight:700;margin-bottom:0.35rem;">${esc(s.q)}</div>
                <div style="color:var(--text-2);line-height:1.5;">${esc(s.a)}</div></div>`
              )
              .join("")}
          </div>
          <div class="card gradient">
            <div style="font-family:'Russo One';font-size:1.25rem;margin-bottom:0.5rem;">Need a human?</div>
            <p style="margin:0 0 1rem;color:var(--text-2);">${esc(disclaimer)}</p>
            <button class="btn btn-primary btn-full" data-go="start">Back to starter tour</button>
          </div>
        </div>`;
    root.querySelector("[data-go]").onclick = () => show("start");
  };

  views.settings = function settings(ctx) {
    const {
      root,
      show,
      lastAddr,
      saveAddr,
      setLiveBag,
      clearSavedAddresses,
      getMode,
      setMode,
      setPortfolioIntent,
    } = ctx;
    const wallet = Wallet();
    const acct = wallet?.getAccount?.() || null;
    root.innerHTML = `
        <div class="page-head"><div><h1 class="page-title">Wallet / settings</h1><p class="page-lede">Injected wallet · guide vs pro nav · local only</p></div></div>
        <div class="grid-2">
          <div class="card">
            <div class="card-row" style="margin-bottom:1rem;">
              <div>
                <div class="label">${acct ? "Connected" : "Not connected"}</div>
                <div style="font-family:'Russo One';" id="wallet-face">${acct ? acct.slice(0, 6) + "…" + acct.slice(-4) : "No wallet"}</div>
                <div class="label" style="margin-top:0.25rem;" id="wallet-note">Read-only connect · no transactions</div>
              </div>
              <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
                <button class="btn btn-sm btn-primary" id="wallet-connect">Connect</button>
                <button class="btn btn-sm" id="wallet-disconnect">Disconnect</button>
                <button class="btn btn-sm" id="wallet-read-now" type="button">Read live now</button>
                <button class="btn btn-sm" id="mode-toggle">Toggle guide / pro</button>
              </div>
            </div>
            <div class="list">
              <div class="list-row"><div class="meta"><div class="t">Guide / Pro desk</div><div class="s">Guide hides Buy and Ladder from nav. Pro shows onramp and ladder links. Stored on this device only.</div></div><span class="tag up" id="mode-pill">guide</span></div>
              <div class="list-row"><div class="meta"><div class="t">Wallet network</div><div class="s" id="chain-note">Wallet chain is separate from Read-live RPC below</div></div><span class="tag" id="chain-pill">—</span></div>
              <div class="list-row"><div class="meta"><div class="t">Watch address</div><div class="s">${esc(lastAddr || "none saved")}</div></div><span class="tag">local</span></div>
            </div>
          </div>
          <div class="stack">
          <div class="card">
            <div class="section-title" style="margin-top:0;">Custom RPC (read-only)</div>
            <p style="margin:0 0 0.75rem;color:var(--text-2);line-height:1.55;">Overrides for Portfolio → Read live. Stored in <code>localStorage</code> as <code>hexclout.rpc</code>. HTTPS endpoints, or <code>http://127.0.0.1</code> / <code>localhost</code> for a local node. CSP allows any HTTPS connect for this. Wrong RPC shows wrong numbers — verify on a block explorer.</p>
            <label class="label" for="rpc-pulse">PulseChain RPC</label>
            <input id="rpc-pulse" spellcheck="false" autocomplete="off" style="width:100%;margin:0.35rem 0 0.65rem;border-radius:10px;border:1px solid var(--border);background:rgba(0,0,0,.22);color:var(--text);padding:.65rem .75rem;font:inherit;" />
            <label class="label" for="rpc-eth">Ethereum RPC</label>
            <input id="rpc-eth" spellcheck="false" autocomplete="off" style="width:100%;margin:0.35rem 0 0.65rem;border-radius:10px;border:1px solid var(--border);background:rgba(0,0,0,.22);color:var(--text);padding:.65rem .75rem;font:inherit;" />
            <div style="display:flex;gap:0.45rem;flex-wrap:wrap;margin-bottom:0.5rem;">
              <button type="button" class="btn btn-sm btn-primary" id="rpc-save">Save RPC</button>
              <button type="button" class="btn btn-sm" id="rpc-reset">Reset defaults</button>
            </div>
            <p class="notice" id="rpc-note" style="text-align:left;padding:0;"></p>
          </div>
          <div class="card">
            <div class="section-title" style="margin-top:0;">Privacy &amp; third parties</div>
            <p style="margin:0;color:var(--text-2);line-height:1.55;">Online use loads Google Fonts and the shared ihelpmaybe hub footer. Only <code>footer.js</code> is integrity-pinned. Scripts that file loads from the same hub (visit config and pixel) are not. The pixel may request <code>script.google.com</code> for <code>data-ihmb-site="hex-clout"</code>. Custom RPC stays read-only: any HTTPS host, or HTTP on <code>127.0.0.1</code> / <code>localhost</code>. Details: <code>SECURITY.md</code>. For an offline run, block those hosts or serve without network.</p>
          </div>
          <div class="card">
            <div class="section-title" style="margin-top:0;">Danger zone</div>
            <p style="margin:0 0 0.85rem;color:var(--text-2);">Clears saved watch addresses, wallet session, and custom RPC on this device. Shared PCs: clear before you leave.</p>
            <button class="btn btn-full" id="clear-saved" style="margin-bottom:0.5rem;">Clear saved addresses</button>
            <button class="btn btn-full" id="reset-demo">Reset demo bag view</button>
          </div>
          </div>
        </div>`;
    const pill = root.querySelector("#mode-pill");
    const face = root.querySelector("#wallet-face");
    const note = root.querySelector("#wallet-note");
    const mode = getMode?.() || "beginner";
    if (pill) pill.textContent = mode === "pro" ? "pro" : "guide";
    const chainApi = window.HexCloutChain;
    const meta = chainApi?.rpcMeta?.() || { pulse: "", eth: "", defaults: {} };
    const pulseIn = root.querySelector("#rpc-pulse");
    const ethIn = root.querySelector("#rpc-eth");
    const rpcNote = root.querySelector("#rpc-note");
    if (pulseIn) pulseIn.value = meta.pulse || "";
    if (ethIn) ethIn.value = meta.eth || "";
    if (rpcNote) {
      rpcNote.textContent = `Active: Pulse ${meta.pulse}${meta.customPulse ? " (custom)" : " (default)"} · ETH ${meta.eth}${meta.customEth ? " (custom)" : " (default)"}`;
    }
    root.querySelector("#rpc-save").onclick = () => {
      try {
        const next = chainApi.setRpc({
          pulse: pulseIn.value.trim(),
          eth: ethIn.value.trim(),
        });
        const m = chainApi.rpcMeta();
        rpcNote.textContent = `Saved. Active Pulse ${next.pulse}${m.customPulse ? " (custom)" : ""} · ETH ${next.eth}${m.customEth ? " (custom)" : ""}`;
      } catch (err) {
        rpcNote.textContent = err?.message || String(err);
      }
    };
    root.querySelector("#rpc-reset").onclick = () => {
      const next = chainApi.resetRpc();
      pulseIn.value = next.pulse;
      ethIn.value = next.eth;
      rpcNote.textContent = `Defaults restored · Pulse ${next.pulse} · ETH ${next.eth}`;
    };
    root.querySelector("#mode-toggle").onclick = () => {
      const next = (getMode?.() || "beginner") === "pro" ? "beginner" : "pro";
      setMode?.(next);
      if (pill) pill.textContent = next === "pro" ? "pro" : "guide";
      show("settings");
    };
    const readNow = root.querySelector("#wallet-read-now");
    const connectBtn = root.querySelector("#wallet-connect");
    const armReadLive = () => {
      connectBtn?.classList.remove("btn-primary");
      readNow?.classList.add("btn-primary");
      if (note) note.textContent = "Connected · read-only. Read live now opens this address.";
    };
    if (acct) armReadLive();
    readNow?.addEventListener("click", () => {
      const acctNow = wallet?.getAccount?.() || "";
      if (acctNow) saveAddr(acctNow);
      setPortfolioIntent?.("live");
      show("portfolio");
    });
    connectBtn.onclick = async () => {
      try {
        const a = await wallet.connect();
        face.textContent = a.slice(0, 6) + "…" + a.slice(-4);
        saveAddr(a);
        armReadLive();
        refreshChain().catch(() => {});
      } catch (err) {
        note.textContent = err?.message || String(err);
      }
    };
    root.querySelector("#wallet-disconnect").onclick = async () => {
      wallet?.disconnect?.();
      face.textContent = "No wallet";
      note.textContent = "Disconnected · wallet site permission unchanged in extension";
      connectBtn?.classList.add("btn-primary");
      readNow?.classList.remove("btn-primary");
      const chainPill = root.querySelector("#chain-pill");
      const chainNote = root.querySelector("#chain-note");
      if (chainPill) chainPill.textContent = "—";
      if (chainNote) chainNote.textContent = "Wallet chain is separate from Read-live RPC below";
    };

    async function refreshChain() {
      const chainPill = root.querySelector("#chain-pill");
      const chainNote = root.querySelector("#chain-note");
      if (!wallet?.getNetworkStatus) return;
      const st = await wallet.getNetworkStatus();
      if (chainPill) {
        if (st.unknown) {
          chainPill.textContent = "Unknown";
          chainPill.className = "tag";
        } else {
          chainPill.textContent = st.supported ? "OK" : "Switch";
          chainPill.className = st.supported ? "tag up" : "tag";
        }
      }
      if (chainNote) chainNote.textContent = st.label + " · bag reads use Settings RPC";
    }
    refreshChain().catch(() => {});
    root.querySelector("#clear-saved").onclick = () => {
      clearSavedAddresses?.();
      chainApi?.resetRpc?.();
      face.textContent = "No wallet";
      note.textContent = "Saved addresses and custom RPC cleared";
      show("settings");
    };
    root.querySelector("#reset-demo").onclick = () => {
      setLiveBag(null);
      show("portfolio");
    };
  };

  window.HexCloutViews = Object.assign(window.HexCloutViews || {}, views);
})();