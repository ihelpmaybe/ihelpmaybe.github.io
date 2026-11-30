/* Fee board and reply link. Pages read these values.
   formEndpoint: leave "" to open an X message with the brief filled in.
   Set "https://formspree.io/f/xxxxxxxx" to email the brief.
   If that send fails, the X message still opens. */
(function () {
  var cfg = {
    replyUrl: "https://x.com/StakeHEX5555",
    replyUserId: "1962906332211904512",
    replyLabel: "Message on X",
    formEndpoint: "",
    offers: [
      {
        id: "wallet",
        name: "Wallet path",
        fee: "$250",
        time: "Usual time \u00b7 3 days",
        line: "One address, one chain, and where the value moved."
      },
      {
        id: "token",
        name: "Token or contract",
        fee: "$450",
        time: "Usual time \u00b7 4 days",
        line: "Supply, holders, liquidity, and the public contract record."
      },
      {
        id: "stake",
        name: "Stake or whale",
        fee: "$800",
        time: "Usual time \u00b7 7 days",
        line: "HEX stakes, or a few wallets, and how they behaved."
      },
      {
        id: "custom",
        name: "Custom",
        fee: "from $500",
        time: "Dated in the quote",
        line: "Any other question. We name the scope and the date first."
      }
    ],
    nums: {
      halfStart: "$1,000",
      rushPct: "50%",
      rushWindow: "48 hours"
    }
  };

  window.CHAIN_BRIEF = cfg;

  function textAll(selector, value) {
    document.querySelectorAll(selector).forEach(function (el) {
      el.textContent = value;
    });
  }

  function apply() {
    cfg.offers.forEach(function (offer) {
      var id = CSS.escape(offer.id);
      textAll('[data-fee="' + id + '"]', offer.fee);
      textAll('[data-time="' + id + '"]', offer.time);
      textAll('[data-name="' + id + '"]', offer.name);
      textAll('[data-line="' + id + '"]', offer.line);
    });
    Object.keys(cfg.nums).forEach(function (key) {
      textAll('[data-num="' + CSS.escape(key) + '"]', cfg.nums[key]);
    });
    document.querySelectorAll("[data-reply]").forEach(function (link) {
      link.href = cfg.replyUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      if (link.hasAttribute("data-reply-label")) {
        link.textContent = cfg.replyLabel;
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", apply);
  } else {
    apply();
  }
})();
