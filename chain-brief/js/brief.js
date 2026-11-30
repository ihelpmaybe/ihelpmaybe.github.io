(function () {
  var cfg = window.CHAIN_BRIEF;
  var form = document.getElementById("brief-form");
  if (!cfg || !form) return;

  var status = document.getElementById("brief-status");
  var out = document.getElementById("brief-out");
  var submitBtn = document.getElementById("brief-submit");
  var chainSelect = document.getElementById("chain");
  var chainOtherField = document.getElementById("chain-other-field");
  var chainOther = document.getElementById("chain-other");
  var menuPick = document.getElementById("menu-pick");
  var menuNote = document.getElementById("menu-note");

  function offerById(id) {
    var list = cfg.offers || [];
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function markPicked(id) {
    document.querySelectorAll("[data-pick]").forEach(function (link) {
      var on = link.getAttribute("data-pick") === id;
      link.textContent = on ? "Chosen" : "Request this";
      var card = link.closest(".offer");
      if (card) card.classList.toggle("is-picked", on);
    });
  }

  function clearPicked() {
    markPicked("");
    if (menuNote) {
      menuNote.hidden = true;
      menuNote.textContent = "";
    }
    if (menuPick) menuPick.value = "";
  }

  function selectOffer(id) {
    var offer = offerById(id);
    if (!offer) return;
    if (menuPick) menuPick.value = offer.name;
    if (menuNote) {
      menuNote.hidden = false;
      menuNote.textContent = "Menu: " + offer.name + ". The quote still names the fee.";
    }
    markPicked(id);
  }

  document.querySelectorAll("[data-pick]").forEach(function (link) {
    link.addEventListener("click", function () {
      selectOffer(link.getAttribute("data-pick"));
    });
  });

  var params = new URLSearchParams(window.location.search);
  if (params.get("offer")) selectOffer(params.get("offer"));

  function fieldOf(id) {
    var input = document.getElementById(id);
    return input ? input.closest(".field") : null;
  }

  function setFieldError(id, message) {
    var field = fieldOf(id);
    var input = document.getElementById(id);
    if (!field || !input) return;
    var err = field.querySelector(".field-error");
    if (message) {
      field.classList.add("is-invalid");
      input.setAttribute("aria-invalid", "true");
      if (err) err.textContent = message;
    } else {
      field.classList.remove("is-invalid");
      input.removeAttribute("aria-invalid");
      if (err) err.textContent = "";
    }
  }

  function clearField(id) {
    setFieldError(id, "");
  }

  form.addEventListener("input", function (event) {
    if (event.target && event.target.id) clearField(event.target.id);
  });
  form.addEventListener("change", function (event) {
    if (event.target && event.target.id) clearField(event.target.id);
  });

  chainSelect.addEventListener("change", function () {
    var show = chainSelect.value === "Other public chain";
    chainOtherField.hidden = !show;
    if (!show) {
      chainOther.value = "";
      clearField("chain-other");
    }
  });

  var budget = document.getElementById("budget");
  var budgetNote = document.getElementById("budget-note");
  var neededNote = document.getElementById("needed-note");

  function dayStart(date) {
    var d = new Date(date.getTime());
    d.setHours(0, 0, 0, 0);
    return d;
  }

  function refreshBudget() {
    if (!budgetNote || !budget) return;
    budgetNote.hidden = budget.value !== "Under $250";
  }

  function refreshNeeded() {
    if (!neededNote) return;
    var value = valueOf("needed");
    if (!value) {
      neededNote.hidden = true;
      neededNote.textContent = "";
      return;
    }
    var picked = new Date(value + "T00:00:00");
    var days = Math.round((dayStart(picked) - dayStart(new Date())) / 86400000);
    if (days >= 0 && days <= 2) {
      neededNote.hidden = false;
      neededNote.textContent = "Inside " + cfg.nums.rushWindow + " is a rush. The quote adds " + cfg.nums.rushPct + " if we can take it.";
      return;
    }
    neededNote.hidden = true;
    neededNote.textContent = "";
  }

  if (budget) budget.addEventListener("change", refreshBudget);
  document.getElementById("needed").addEventListener("change", refreshNeeded);

  function setStatus(message, bad) {
    status.hidden = false;
    status.textContent = message;
    status.classList.toggle("is-bad", !!bad);
  }

  function valueOf(id) {
    var el = document.getElementById(id);
    return el ? el.value.trim() : "";
  }

  function validate() {
    var ok = true;
    var first = null;

    function fail(id, message) {
      setFieldError(id, message);
      if (!first) first = document.getElementById(id);
      ok = false;
    }

    ["name", "reply", "chain", "look", "budget", "chain-other", "needed"].forEach(clearField);
    refreshBudget();
    refreshNeeded();

    if (valueOf("name").length < 2) fail("name", "Add your name.");
    if (valueOf("reply").length < 3) fail("reply", "Add an X handle or email.");
    if (!chainSelect.value) fail("chain", "Choose a chain.");
    if (chainSelect.value === "Other public chain" && valueOf("chain-other").length < 2) {
      fail("chain-other", "Name the public chain.");
    }
    if (valueOf("needed")) {
      var picked = new Date(valueOf("needed") + "T00:00:00");
      if (dayStart(picked) < dayStart(new Date())) fail("needed", "That date has passed.");
    }
    if (valueOf("look").length < 12) fail("look", "Say what to look at, in a sentence.");
    if (!valueOf("budget")) fail("budget", "Choose a budget band.");

    if (first) first.focus();
    return ok;
  }

  function chainLabel() {
    if (chainSelect.value === "Other public chain") {
      return "Other public chain (" + valueOf("chain-other") + ")";
    }
    return chainSelect.value;
  }

  function collect() {
    return {
      name: valueOf("name"),
      reply: valueOf("reply"),
      chain: chainLabel(),
      menu: menuPick ? menuPick.value : "",
      needed: valueOf("needed"),
      budget: valueOf("budget"),
      decision: valueOf("decision"),
      look: valueOf("look")
    };
  }

  function formatBrief(data) {
    return [
      "Chain Brief",
      "",
      "Name: " + data.name,
      "Reply: " + data.reply,
      "Chain: " + data.chain,
      "Menu: " + (data.menu || "(not chosen)"),
      "Needed by: " + (data.needed || "(none)"),
      "Budget: " + data.budget,
      "Decision: " + (data.decision || "(none)"),
      "",
      "What to look at:",
      data.look
    ].join("\n");
  }

  function showOut(text) {
    out.hidden = false;
    out.textContent = text;
  }

  function copyTextSync(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "0";
    area.style.left = "0";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.focus();
    area.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
    document.body.removeChild(area);
    return ok;
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(
        function () { return true; },
        function () { return copyTextSync(text); }
      );
    }
    return Promise.resolve(copyTextSync(text));
  }

  function openReply() {
    return window.open(cfg.replyUrl, "_blank", "noopener,noreferrer");
  }

  function selectOut() {
    var range = document.createRange();
    range.selectNodeContents(out);
    var sel = window.getSelection();
    if (!sel) return;
    sel.removeAllRanges();
    sel.addRange(range);
  }

  function endpoint() {
    return (cfg.formEndpoint || "").trim();
  }

  function postBrief(url, data, text) {
    var body = {
      name: data.name,
      reply: data.reply,
      chain: data.chain,
      menu: data.menu,
      neededBy: data.needed,
      budget: data.budget,
      decision: data.decision,
      look: data.look,
      brief: text,
      _subject: "Chain Brief \u2014 " + data.name
    };
    if (data.reply.indexOf("@") !== -1) body._replyto = data.reply;
    return fetch(url, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    }).then(function (res) { return res.ok; });
  }

  function pasteLine(copied, opened) {
    if (copied && opened) return "Brief copied. Paste it in a message on X.";
    if (copied) return "Brief copied. The X tab did not open. Use Message on X and paste.";
    if (opened) return "Copy was blocked. Select the brief below, then paste it on X.";
    return "Copy was blocked and the X tab did not open. Select the brief below and use Message on X.";
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!validate()) {
      setStatus("Add the missing pieces before sending.", true);
      return;
    }

    var data = collect();
    var text = formatBrief(data);
    showOut(text);
    out.scrollIntoView({ block: "nearest" });
    submitBtn.disabled = true;

    var copiedNow = copyTextSync(text);
    var url = endpoint();
    if (!url) {
      var opened = openReply();
      if (!copiedNow) selectOut();
      setStatus(pasteLine(copiedNow, !!opened), false);
      submitBtn.disabled = false;
      if (!copiedNow) {
        copyText(text).then(function (copied) {
          if (!copied) return;
          setStatus(pasteLine(true, !!opened), false);
        });
      }
      return;
    }

    setStatus("Sending the brief.", false);
    postBrief(url, data, text).then(
      function (ok) { return ok; },
      function () { return false; }
    ).then(function (ok) {
      return copyText(text).then(function (copied) {
        return { ok: ok, copied: copied };
      });
    }).then(function (result) {
      if (result.ok) {
        setStatus(
          result.copied
            ? "Brief sent. A copy is below if you want it."
            : "Brief sent. The copy is below.",
          false
        );
        form.reset();
        chainOtherField.hidden = true;
        if (budgetNote) budgetNote.hidden = true;
        if (neededNote) neededNote.hidden = true;
        clearPicked();
        return;
      }
      if (!result.copied) selectOut();
      var openedLater = openReply();
      setStatus(
        "The email send failed. " + pasteLine(result.copied, !!openedLater),
        true
      );
    }).then(
      function () { submitBtn.disabled = false; },
      function () { submitBtn.disabled = false; }
    );
  });
})();
