/* Great Canadian Roofing & Exteriors — site behaviour
   1. Mobile menu   2. Reveal on scroll   3. Roof health check
   4. Multi-step quote form   5. AI chat assistant
*/
(() => {
  "use strict";

  // ---- Settings you can change -------------------------------------------
  const CONFIG = {
    phone: "(403) 555-0134",
    // Optional AI backend. Point this at a server route (for example a serverless
    // function that calls the Claude or OpenAI API with your business context).
    // It should accept POST {message} and return JSON {reply}. Leave '' to use the
    // built-in assistant, which works without any server.
    assistantEndpoint: "",
    // Optional form endpoint (Formspree, your CRM, or a WordPress REST route).
    // Receives POST JSON. Leave '' to show the confirmation only.
    formEndpoint: "",
  };

  document.documentElement.classList.add("js");
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  // ---- 1. Mobile menu ------------------------------------------------------
  const toggle = $(".nav-toggle");
  const menu = $("#menu");
  if (toggle && menu) {
    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      menu.classList.toggle("open", open);
    };
    toggle.addEventListener("click", () =>
      setOpen(toggle.getAttribute("aria-expanded") !== "true"),
    );
    $$("a", menu).forEach((a) =>
      a.addEventListener("click", () => setOpen(false)),
    );
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setOpen(false);
    });
  }

  // ---- 2. Reveal on scroll -------------------------------------------------
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in"));
  }

  // ---- 3. Roof health check -----------------------------------------------
  const healthForm = $("#health-form");
  const result = $("#health-result");
  const RULES = {
    leak: { urgent: true, service: "Emergency leak", label: "Leak" },
    ceiling: {
      urgent: true,
      service: "Emergency leak",
      label: "Ceiling stains",
    },
    storm: {
      urgent: false,
      service: "Roof repair",
      label: "Storm damage",
      claim: true,
    },
    sag: { urgent: true, service: "Roof repair", label: "Sagging" },
    shingle: { urgent: false, service: "Roof repair", label: "Shingles" },
    flashing: { urgent: false, service: "Roof repair", label: "Flashing" },
    gutter: { urgent: false, service: "Eavestroughs", label: "Gutters" },
    siding: { urgent: false, service: "Siding", label: "Siding" },
  };

  if (healthForm) {
    healthForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const picked = $$('input[name="s"]:checked', healthForm).map(
        (i) => i.value,
      );
      const title = $("#result-title");
      const text = $("#result-text");
      const actions = $("#result-actions");
      actions.innerHTML = "";

      const urgent = picked.some((k) => RULES[k]?.urgent);
      const claim = picked.some((k) => RULES[k]?.claim);
      const service =
        picked.map((k) => RULES[k]?.service).find(Boolean) || "Roof repair";
      let level = "routine";

      if (picked.length === 0) {
        title.textContent = "No warning signs picked";
        text.textContent =
          "That is a good sign. A free routine inspection is still worth it before winter, so small issues do not turn into leaks.";
      } else if (urgent) {
        level = "urgent";
        title.textContent = "This may need attention now";
        text.textContent =
          "Leaks and ceiling stains can get worse quickly. Call our 24/7 emergency line. Move valuables away from the spot and take photos before anyone starts work.";
        actions.append(
          makeLink("tel:+14035550134", "Call emergency line", "btn-primary"),
        );
      } else if (picked.length >= 2) {
        level = "inspect";
        title.textContent = "An inspection is recommended";
        text.textContent =
          "You noticed more than one sign. A free inspection will confirm the cause and give you a written quote.";
      } else {
        title.textContent = "Worth a free inspection";
        text.textContent =
          "One sign is worth checking early. We will look at it and tell you honestly whether it needs work.";
      }

      if (claim) {
        text.textContent +=
          " Storm damage may be covered by insurance, and we can document it for your adjuster.";
      }

      actions.append(
        makeButton("Book inspection", "btn-light", () => prefillQuote(service)),
      );
      result.dataset.level = level;
      result.hidden = false;
      result.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  function makeLink(href, label, cls) {
    const a = document.createElement("a");
    a.href = href;
    a.className = `btn btn-sm ${cls}`;
    a.textContent = label;
    return a;
  }

  function makeButton(label, cls, onClick) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `btn btn-sm ${cls}`;
    b.textContent = label;
    b.addEventListener("click", onClick);
    return b;
  }

  // ---- 4. Multi-step quote form ------------------------------------------
  const quote = $("#quote-form");
  const quoteDone = $("#quote-done");
  const quoteError = $("#quote-error");

  if (quote) {
    const steps = $$(".step", quote);
    const bars = $$(".progress span");
    let current = 1;

    const showStep = (n) => {
      current = n;
      steps.forEach((s, i) => {
        s.hidden = i !== n - 1;
      });
      bars.forEach((b, i) => b.classList.toggle("on", i < n));
      quoteError.hidden = true;
    };

    const stepValid = (n) => {
      const fields = $$("input, select, textarea", steps[n - 1]);
      return fields.every((f) => f.reportValidity());
    };

    $$("[data-next]", quote).forEach((b) =>
      b.addEventListener("click", () => {
        if (stepValid(current)) showStep(current + 1);
      }),
    );
    $$("[data-back]", quote).forEach((b) =>
      b.addEventListener("click", () => showStep(current - 1)),
    );

    quote.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!stepValid(3)) return;
      const submitBtn = $('button[type="submit"]', quote);
      const data = Object.fromEntries(new FormData(quote).entries());
      data.source = location.href;
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending…";
      try {
        if (CONFIG.formEndpoint) {
          const res = await fetch(CONFIG.formEndpoint, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify(data),
          });
          if (!res.ok) throw new Error("Form request failed");
        }
        quote.hidden = true;
        quoteDone.hidden = false;
        quoteDone.scrollIntoView({ behavior: "smooth", block: "center" });
      } catch (err) {
        quoteError.hidden = false;
        submitBtn.disabled = false;
        submitBtn.textContent = "Get my free quote";
      }
    });

    window.prefillQuote = (service) => {
      const radio = $(
        `input[name="service"][value="${CSS.escape(service)}"]`,
        quote,
      );
      if (radio) radio.checked = true;
      showStep(1);
      document.getElementById("quote").scrollIntoView({ behavior: "smooth" });
    };
  }

  // ---- 5. AI chat assistant -----------------------------------------------
  // Knowledge base. Add or edit answers here. Every answer uses only facts
  // the business has published; do not add prices or promises that are not confirmed.
  const KB = [
    {
      keys: ["leak", "emergency", "storm", "urgent", "flood", "drip", "water"],
      reply:
        "For an active leak or storm damage, call our 24/7 emergency line at (403) 555-0134 now. Move valuables away from the drip and take a few photos. Want me to book a free inspection too?",
    },
    {
      keys: ["insurance", "claim", "adjuster"],
      reply:
        "Yes, we help with insurance claims. We document the damage with photos and a written report that you can give to your adjuster.",
    },
    {
      keys: ["price", "cost", "how much", "estimate", "quote"],
      reply:
        "Every roof is different, so we confirm the price after a free inspection and give you a written quote before any work starts. Shall I help you book one?",
    },
    {
      keys: ["financ", "payment", "pay "],
      reply:
        "Financing options are available on larger projects. We will go over them when we write your quote.",
    },
    {
      keys: [
        "area",
        "city",
        "calgary",
        "red deer",
        "edmonton",
        "saskatoon",
        "where",
        "location",
        "serve",
      ],
      reply:
        "We serve Calgary, Red Deer, Edmonton and Saskatoon. Our head office is at Bay 7, 1936 25 Ave NE, Calgary.",
    },
    {
      keys: ["hour", "open", "when"],
      reply:
        "Our emergency line is open 24/7. For routine bookings, leave your details in the quote form and our team will call you back.",
    },
    {
      keys: [
        "service",
        "repair",
        "replace",
        "siding",
        "gutter",
        "eavestrough",
        "window",
        "skylight",
        "insulation",
        "restor",
      ],
      reply:
        "We do roof repair, roof replacement, roof restoration, siding, eavestroughs, and windows, skylights and insulation. Tell me which one you need, or try the AI roof check.",
    },
    {
      keys: ["book", "inspection", "appointment", "visit", "free"],
      reply:
        "Our inspections are free and come with no obligation. Use the free quote form, or call (403) 555-0134 and we will arrange a time.",
    },
  ];
  const FALLBACK =
    "I can help with repairs, replacements, siding, eavestroughs, emergencies, insurance claims and booking a free inspection. What do you need?";
  const CHIPS = [
    "Emergency leak",
    "Book a free inspection",
    "Insurance claims",
    "Service areas",
  ];

  const panel = $("#chat-panel");
  const log = $("#chat-log");
  const chips = $("#chat-chips");
  const chatForm = $("#chat-form");
  const chatInput = $("#chat-input");
  const fab = $(".chat-fab");
  let greeted = false;

  const addMsg = (text, who) => {
    const div = document.createElement("div");
    div.className = `msg msg--${who}`;
    div.textContent = text;
    log.append(div);
    log.scrollTop = log.scrollHeight;
    return div;
  };

  const localAnswer = (text) => {
    const t = text.toLowerCase();
    const hit = KB.find((item) => item.keys.some((k) => t.includes(k)));
    return hit ? hit.reply : FALLBACK;
  };

  const getAnswer = async (text) => {
    if (CONFIG.assistantEndpoint) {
      try {
        const res = await fetch(CONFIG.assistantEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: text }),
        });
        if (!res.ok) throw new Error("Assistant request failed");
        const data = await res.json();
        if (data && data.reply) return data.reply;
      } catch (err) {
        // Fall through to the built-in assistant so the visitor always gets an answer.
      }
    }
    await new Promise((r) => setTimeout(r, 450));
    return localAnswer(text);
  };

  const renderChips = () => {
    chips.innerHTML = "";
    CHIPS.forEach((label) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.textContent = label;
      b.addEventListener("click", () => send(label));
      chips.append(b);
    });
  };

  const send = async (raw) => {
    const text = (raw ?? chatInput.value).trim();
    if (!text) return;
    chatInput.value = "";
    addMsg(text, "me");
    const typing = addMsg("Typing…", "bot");
    typing.classList.add("msg--typing");
    const reply = await getAnswer(text);
    typing.remove();
    addMsg(reply, "bot");

    if (/book|inspection|quote/i.test(text)) {
      const link = document.createElement("button");
      link.type = "button";
      link.className = "chip";
      link.textContent = "Open the quote form";
      link.addEventListener("click", () => {
        closeChat();
        $("#quote").scrollIntoView({ behavior: "smooth" });
      });
      log.append(link);
      log.scrollTop = log.scrollHeight;
    }
  };

  const openChat = () => {
    if (!panel) return;
    panel.hidden = false;
    fab?.setAttribute("aria-expanded", "true");
    if (!greeted) {
      addMsg(
        "Hi, I can answer questions about repairs, replacements, siding, costs, insurance claims and booking. Emergency? Call (403) 555-0134 now.",
        "bot",
      );
      greeted = true;
      renderChips();
    }
    chatInput.focus({ preventScroll: true });
  };

  const closeChat = () => {
    if (!panel) return;
    panel.hidden = true;
    fab?.setAttribute("aria-expanded", "false");
  };

  $$("[data-chat-open]").forEach((b) => b.addEventListener("click", openChat));
  $$("[data-chat-close]").forEach((b) =>
    b.addEventListener("click", closeChat),
  );
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && panel && !panel.hidden) closeChat();
  });
  chatForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    send();
  });

  // ---- Footer year ---------------------------------------------------------
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
