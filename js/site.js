// The same navigation is used on each page.
(() => {
  const $ = (id) => document.getElementById(id);
  if (document.documentElement?.hasAttribute?.("data-school-root")) {
    // Preserve existing bookmarks from the period when Story Lab was at the root.
    function gameLink() {
      if (/^#(?:grades|grade|subject|unit|sim|play|circle)(?:\/|$)/.test(location.hash) ||
          (!location.hash && new URLSearchParams(location.search).has('book'))) {
        location.replace('games.html' + location.search + location.hash);
      }
    }
    gameLink();
    window.addEventListener('hashchange',gameLink);
  }
  // Preserve bookmarks from the earlier one-page site.
  if (document.body.classList.contains("index-body")) {
    const paths = {
      "#library": "library.html",
      "#school": "school.html",
      "#life": "news.html#life",
      "#live-news": "news.html#live-news",
      "#lab": "tools.html",
    };
    const path = paths[location.hash];
    if (path) location.replace(window.localRoute ? window.localRoute(path) : path);
    if (location.hash === "#assistant")
      addEventListener("DOMContentLoaded", () => {
        $("school-greeting")?.close();
        window.openOrbit();
      });
  }
  // Existing links to the campus photos now land in News & events.
  if (document.body.classList.contains("school-body")) {
    const lifeLink = () => {
      if (location.hash === "#life") location.replace("news.html#life");
    };
    lifeLink();
    window.addEventListener("hashchange", lifeLink);
  }
  if ($("year")) $("year").textContent = new Date().getFullYear();
  // Privacy pages use the same notebook, but have no footer or notes shortcut.
  // Build the missing control before the shared Notes listener is installed.
  if (!$("field-shortcut") && !$("year")) {
    const notes = document.createElement("button");
    notes.id = "field-shortcut";
    notes.type = "button";
    notes.setAttribute("aria-label", "Open notes");
    notes.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3H20V21H6ZM3 7H8M3 12H8M3 17H8M12 8H16M12 12H16"/></svg><span>Notes</span>';
    document.body.append(notes);
  }
  // One set of links. Dock it on the desktop or move it into the phone drawer.
  const menu = $("menu");
  const nav = $("navigation");
  const panel = document.createElement("dialog");
  panel.id = "school-menu";
  panel.setAttribute("aria-labelledby", "school-menu-title");
  panel.innerHTML = `
    <div class="drawer-heading">
      <h2 id="school-menu-title">Menu</h2>
      <button type="button" aria-label="Close menu" autofocus>×</button>
    </div>`;
  function openSettings() {
    if (panel.open) panel.close();
    $("school-greeting")?.close();
    window.NewayExtras.open();
  }
  const fromLink = () => {
    if (location.hash === "#ai-voice") openSettings();
  };
  window.addEventListener("DOMContentLoaded", fromLink);
  window.addEventListener("hashchange", fromLink);
  const wide = window.matchMedia?.("(min-width: 840px)");
  const host = nav.parentNode;
  const gear = host?.querySelector(".header-settings");
  function placeNavigation() {
    if (wide?.matches && host) {
      if (panel.open) panel.close();
      host.insertBefore(nav, gear);
    } else panel.append(nav);
  }
  placeNavigation();
  if (wide?.addEventListener) wide.addEventListener("change", placeNavigation);
  else wide?.addListener?.(placeNavigation);
  document.body.append(panel);
  menu.setAttribute("aria-controls", panel.id);
  menu.setAttribute("aria-haspopup", "dialog");
  menu.innerHTML =
    '<svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true"><path d="M3 5h18M3 12h18M3 19h18"/></svg>';

  menu.onclick = () => {
    if (panel.open) return;
    panel.showModal();
    menu.setAttribute("aria-expanded", "true");
    window.NewayGlassMotion?.morph(panel, menu);
  };
  function dismissMenu() {
    if (!panel.open || panel.dataset.glassMorph === "close") return;
    if (window.NewayGlassMotion) window.NewayGlassMotion.morph(panel, menu, true, () => panel.close());
    else panel.close();
  }
  panel.querySelector("button").onclick = dismissMenu;
  panel.addEventListener("cancel", event => {
    event.preventDefault();
    dismissMenu();
  });
  panel.onclick = (event) => {
    if (event.target === panel) {
      const box = panel.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dismissMenu();
    }
    if (event.target.closest("a")) panel.close();
  };
  panel.onclose = () => menu.setAttribute("aria-expanded", "false");

  // Greet on a direct visit, not on each trip back from a lesson.
  function enteringSite() {
    if (!document.body.classList.contains("index-body")) return false;
    if (location.hash || new URLSearchParams(location.search).has("page")) return false;
    const navigation = performance.getEntriesByType?.("navigation")[0]?.type;
    if (navigation === "back_forward") return false;
    if (navigation === "reload" || window.newayFirstVisit) return true;
    // A no-referrer policy also clears document.referrer for internal links.
    try { sessionStorage.getItem("neway.visit"); return false; }
    catch { return true; }
  }
  if (enteringSite()) {
    const greeting = document.createElement("dialog");
    greeting.id = "school-greeting";
    greeting.setAttribute("aria-labelledby", "school-greeting-title");
    greeting.innerHTML = `
      <button class="dismiss" type="button" aria-label="Close welcome">×</button>
      <div class="welcome-art" aria-hidden="true"><img src="${window.newayAssetPrefix}images/orbit.svg?v=orbit21" width="82" height="82" alt=""></div>
      <h2 id="school-greeting-title">Welcome to <span>Neway Challenge Academy</span> Website</h2>
      <div class="welcome-actions">
        <button class="button" type="button" autofocus>Enter website</button>
        <button class="button outline" type="button">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6M19 6q6 6 0 12"/></svg>
          <span>Listen</span>
        </button>
      </div>`;
    document.body.append(greeting);
    const listen = greeting.querySelector(".outline");
    const label = listen.querySelector("span");
    // The welcome is pre-rendered using the same Kokoro Heart (af_heart) voice
    // in AI & voice. Listen and Enter work before any model is downloaded.
    const clip = new Audio();
    clip.preload = "auto";
    clip.src = window.newayAssetPrefix + "audio/speech/welcome.mp3?v=heart14";
    let entered=false, heard=false, playing=false, sequence=0;
    function silence(){
      ++sequence;
      playing=false;
      clip.pause();
      clip.currentTime=0;
      label.textContent="Listen";
    }
    clip.onended=()=>{playing=false; label.textContent="Listen"};
    async function greet(){
      if (playing||document.hidden) return;
      playing=true;
      const token=++sequence;
      try {
        label.textContent = "Stop";
        await clip.play();
        if(token===sequence)heard=true;
      } catch {
        if(token!==sequence)return;
        playing=false;
        label.textContent = "Try again";
      }
    }
    listen.onclick=()=>{
      if(playing){heard=true;silence()}
      else greet();
    };
    greeting.querySelector(".dismiss").onclick=()=>{silence();greeting.close()};
    greeting.querySelector(".button").onclick = () => {
      if(entered)return;
      entered=true;
      if(!heard&&!playing)greet();
      greeting.close();
    };
    greeting.onclose=()=>{if(!entered)silence()};
    greeting.showModal();
    window.addEventListener("neway:stop-welcome",silence);
    document.addEventListener("visibilitychange",()=>{if(document.hidden)silence()});
    addEventListener("pagehide", () => {silence();greeting.close()}, { once: true });
  }

  // The discovery card opens the same chat as the corner shortcut.
  document.querySelectorAll("[data-chat]").forEach((button) => {
    button.onclick = () => {
      if (panel.open) panel.close();
      window.openOrbit();
    };
  });

  // Bring the original page sections into view as the reader scrolls.
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const element = entry.target;
          element.classList.add(element.matches(".discovery-tile") ? "discovered" : "seen");
          observer.unobserve(element);
        }
      },
      { threshold: 0.08 },
    );
    document
      .querySelectorAll(".hero-copy,.hero-art,.heading,.stages,.gallery,.lab,.discovery-tile")
      .forEach((element) => observer.observe(element));
  }
  const progress = document.createElement("div");
  progress.className = "reading-progress";
  progress.setAttribute("aria-hidden", "true");
  document.body.append(progress);
  let queued = false;
  const update = () => {
    const range = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = "scaleX(" + (range > 0 ? scrollY / range : 0) + ")";
    queued = false;
  };
  addEventListener(
    "scroll",
    () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  addEventListener("resize", update);
  update();

  // Close the photo viewer or the book information panel.
  document.querySelectorAll("#photo-dialog, #source-dialog").forEach((dialog) => {
    dialog.querySelector(".close").onclick = () => dialog.close();
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
  });
  if (!$("photo-dialog")) return;
  const photos = [...document.querySelectorAll("#life [data-photo]")];
  let photoIndex = 0;
  function showPhoto(index) {
    photoIndex = (index + photos.length) % photos.length;
    const photo = photos[photoIndex];
    $("large-photo").src = photo.dataset.photo;
    $("large-photo").alt = photo.dataset.caption;
    $("photo-caption").textContent = photo.dataset.caption;
    $("photo-position").textContent = photoIndex + 1 + " / " + photos.length;
  }
  const photoControls = document.createElement("div");
  photoControls.className = "photo-controls";
  photoControls.innerHTML =
    '<button type="button" id="previous-photo" aria-label="Previous photo">← Previous</button><span id="photo-position" aria-live="polite"></span><button type="button" id="next-photo" aria-label="Next photo">Next →</button>';
  $("photo-dialog").append(photoControls);
  photos.forEach((button, index) =>
    button.addEventListener("click", () => {
      showPhoto(index);
      $("photo-dialog").showModal();
    }),
  );
  $("previous-photo").addEventListener("click", () => showPhoto(photoIndex - 1));
  $("next-photo").addEventListener("click", () => showPhoto(photoIndex + 1));
  document.addEventListener("keydown", (event) => {
    if (!$("photo-dialog").open) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showPhoto(photoIndex - 1);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      showPhoto(photoIndex + 1);
    }
  });
})();
