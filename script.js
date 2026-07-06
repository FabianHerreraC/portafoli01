// ----- Fragmentos de la maqueta editorial (siguen la imagen de referencia) -----
// La unión de los textos equivale al párrafo completo.
const FRAGMENTS = {
  es: [
    { num: "1.", cls: "frag--1a", text: "En los dígitos están, sin confundirse, todos" },
    { num: "", cls: "frag--1b", text: "los universos posibles, al mismo tiempo y en el mismo lugar." },
    { num: "2.", cls: "frag--2", text: "En ese espacio también están el humano y su máquina, que son origen y destino el uno del otro." },
    { num: "3.", cls: "frag--3", text: "Nadie es autor de nada. Crear es conectar con la conciencia, articulando un lenguaje que busca nombrar en infinito." },
    { num: "6.", cls: "frag--6", text: "Estos dígitos nos muestran que en todo, absolutamente todo, hay vida." },
  ],
  en: [
    { num: "1.", cls: "frag--1a", text: "In digits lie, without confusion, all possible" },
    { num: "", cls: "frag--1b", text: "universes, at the same time and in the same place." },
    { num: "2.", cls: "frag--2", text: "In that space are also the human and its machine, which are origin and destiny of one another." },
    { num: "3.", cls: "frag--3", text: "No one is the author of anything. To create is to connect with consciousness, articulating a language that seeks to name into infinity." },
    { num: "6.", cls: "frag--6", text: "These digits show us that in everything, absolutely everything, there is life." },
  ],
};

// ----- Palabras del menú en cada idioma -----
const MENU = {
  es: [
    { label: "Trabajo", href: "#trabajo" },
    { label: "Acerca", href: "#acerca" },
  ],
  en: [
    { label: "Work", href: "#trabajo" },
    { label: "About", href: "#acerca" },
  ],
};

let currentLang = "es";
let menuMode = false;
let wordGroups = []; // [[span, ...], ...] — letras agrupadas por palabra
let allChars = []; // todas las letras en orden

// ----- Giro tipo tablero: scramble de 1 y 0 hasta aterrizar en finalChar -----
const GLYPHS = ["0", "1"];

function rollLetter(span, finalChar) {
  if (span._rolling) return;
  span._rolling = true;

  const target = finalChar != null ? finalChar : span.dataset.char;
  span.style.width = span.getBoundingClientRect().width + "px";

  const steps = 5 + Math.floor(Math.random() * 4);
  let i = 0;

  const tick = () => {
    span.textContent =
      i === steps ? target : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

    span.classList.remove("flap");
    void span.offsetWidth;
    span.classList.add("flap");

    if (i < steps) {
      i++;
      setTimeout(tick, 150);
    } else {
      span._rolling = false;
      span.style.width = "";
    }
  };

  tick();
}

function onLetterHover(span) {
  if (menuMode) {
    if (span.classList.contains("menu-letter") || span.classList.contains("gap")) return;
    rollLetter(span, "0"); // los ceros siguen titilando
  } else {
    rollLetter(span);
  }
}

// ----- Construye los fragmentos numerados con letras interactivas -----
function buildFragments(lang) {
  const intro = document.getElementById("intro");
  if (!intro) return;

  // Elimina fragmentos previos (conserva los marcadores sueltos 4. y 5.).
  intro.querySelectorAll(".frag").forEach((el) => el.remove());
  wordGroups = [];
  allChars = [];

  FRAGMENTS[lang].forEach((frag) => {
    const block = document.createElement("div");
    block.className = "frag " + frag.cls;

    if (frag.num) {
      const num = document.createElement("span");
      num.className = "frag__num";
      num.textContent = frag.num;
      block.appendChild(num);
    }

    const words = frag.text.split(" ");
    words.forEach((word, wi) => {
      const wordEl = document.createElement("span");
      wordEl.className = "word";

      const group = [];
      for (const ch of word) {
        const span = document.createElement("span");
        span.className = "char";
        span.dataset.char = ch;
        span.textContent = ch;
        span.addEventListener("mouseenter", () => onLetterHover(span));
        wordEl.appendChild(span);
        group.push(span);
        allChars.push(span);
      }

      block.appendChild(wordEl);
      wordGroups.push(group);
      if (wi < words.length - 1) {
        block.appendChild(document.createTextNode(" "));
      }
    });

    intro.appendChild(block);
  });
}

// ----- Colapso: todo se vuelve 0 y emergen las palabras del menú -----
function enterMenuMode() {
  if (menuMode) return;
  menuMode = true;

  const items = MENU[currentLang];
  const usedGroups = new Set();
  const reveal = new Map(); // span -> { char, word, href }
  const blanks = new Set(); // letras en blanco (espacio alrededor del menú)

  items.forEach((item, idx) => {
    const len = item.label.length;

    let candidates = wordGroups
      .map((g, i) => ({ g, i }))
      .filter((o) => !usedGroups.has(o.i) && o.g.length >= len + 2);

    if (candidates.length === 0) {
      candidates = wordGroups
        .map((g, i) => ({ g, i }))
        .filter((o) => !usedGroups.has(o.i) && o.g.length >= len);
    }
    if (candidates.length === 0) {
      candidates = wordGroups
        .map((g, i) => ({ g, i }))
        .filter((o) => !usedGroups.has(o.i));
    }
    if (candidates.length === 0) return;

    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    usedGroups.add(pick.i);

    const roomy = pick.g.length >= len + 2;
    const lo = roomy ? 1 : 0;
    const hi = roomy ? pick.g.length - len - 1 : Math.max(0, pick.g.length - len);
    const offset = lo + Math.floor(Math.random() * (hi - lo + 1));

    for (let k = 0; k < len; k++) {
      const span = pick.g[offset + k];
      if (!span) break;
      reveal.set(span, { char: item.label[k], word: idx, href: item.href });
    }

    const before = pick.g[offset - 1];
    const after = pick.g[offset + len];
    if (before) blanks.add(before);
    if (after) blanks.add(after);
  });

  allChars.forEach((span) => {
    const info = reveal.get(span);
    const delay = Math.random() * 600;
    setTimeout(() => {
      if (info) {
        span.classList.add("menu-letter");
        span.dataset.word = info.word;
        span.dataset.href = info.href;
        rollLetter(span, info.char);
      } else if (blanks.has(span)) {
        span.classList.add("gap");
        rollLetter(span, " ");
      } else {
        span.classList.add("zero");
        rollLetter(span, "0");
      }
    }, delay);
  });
}

// ----- Salir del menú: los ceros vuelven al texto inicial (misma animación) -----
function exitMenuMode() {
  if (!menuMode) return;
  menuMode = false;

  allChars.forEach((span) => {
    span.classList.remove("zero", "menu-letter", "gap", "is-hover");
    delete span.dataset.word;
    delete span.dataset.href;
    const delay = Math.random() * 600;
    setTimeout(() => rollLetter(span, span.dataset.char), delay);
  });
}

// ----- Idioma -----
function setLanguage(lang) {
  currentLang = lang;
  menuMode = false;
  buildFragments(lang);
  renderAbout(lang);
  if (refreshWorkTexts) refreshWorkTexts();

  const sw = document.getElementById("langSwitch");
  if (sw) sw.textContent = lang === "es" ? "EN" : "ES";
  document.documentElement.lang = lang;
  document.title = lang === "es" ? "Portafolio" : "Portfolio";
}

// ----- Contador de visitas -----
function initCounter() {
  const el = document.getElementById("counter");
  if (!el) return;
  const stored = localStorage.getItem("visitCount");
  const value = stored === null ? 1 : parseInt(stored, 10) + 1;
  localStorage.setItem("visitCount", value);
  el.textContent = String(value).padStart(4, "0");
}

// ----- Galería lateral de la sección Trabajo -----
// Cada proyecto tiene título, texto y (opcional) link en ambos idiomas.
const PROJECTS = [
  {
    title: { es: "El Libro", en: "The Book" },
    text: {
      es:
        "Cortometraje que explora, a través de metáforas visuales, la idea de una biblioteca " +
        "infinita que la humanidad ha venido escribiendo desde los inicios de la historia. " +
        "La pieza propone una lectura poética de los modelos de lenguaje, entendidos como la " +
        "culminación de ese archivo colectivo: un lugar donde toda la escritura humana converge " +
        "y vuelve a hablar. Las imágenes construyen un puente entre la memoria escrita del pasado " +
        "y las nuevas formas de generación de texto, planteando preguntas sobre autoría, " +
        "acumulación y sentido.",
      en:
        "Short film that explores, through visual metaphors, the idea of an infinite library " +
        "that humanity has been writing since the beginning of history. The piece proposes a " +
        "poetic reading of language models, understood as the culmination of that collective " +
        "archive: a place where all human writing converges and speaks again. The images build " +
        "a bridge between the written memory of the past and the new forms of text generation, " +
        "raising questions about authorship, accumulation and meaning.",
    },
    link: {
      label: { es: "Ver la pieza", en: "Watch the piece" },
      url: "https://www.instagram.com/reel/DLQqbO9uFEz/",
    },
    images: ["P1A.mp4", "P1B.mp4"],
  },
  {
    title: { es: "La República", en: "The Republic" },
    text: {
      es:
        "Proyecto interactivo de visualización de datos que explora las narrativas no lineales. " +
        "A partir de la metáfora de las galaxias y de los mapas entendidos como modelos de grafo, " +
        "construye un ejercicio de índice que permite recorrer la información por asociación y no " +
        "por secuencia. El resultado invita a leer los datos como un territorio abierto, donde cada " +
        "nodo abre rutas posibles y el usuario traza su propio camino de lectura.",
      en:
        "Interactive data-visualization project that explores non-linear narratives. Drawing on " +
        "the metaphor of galaxies and of maps understood as graph models, it builds an index " +
        "exercise that lets information be traversed by association rather than by sequence. The " +
        "result invites us to read data as an open territory, where each node opens possible " +
        "routes and the user traces their own reading path.",
    },
    images: ["P2A.mp4", "p2B.png", "p2C.png"],
  },
  {
    title: { es: "Religión Digital", en: "Digital Religion" },
    text: {
      es:
        "Podcast que indaga en la dimensión espiritual de la inteligencia artificial y en sus " +
        "posibilidades simbólicas. Cada episodio piensa la IA más allá de lo técnico y la sitúa en " +
        "el terreno de lo sagrado, lo ritual y lo mítico, preguntándose qué formas de creencia, de " +
        "asombro y de sentido emergen cuando las máquinas empiezan a hablar. Es una conversación " +
        "sobre los nuevos vínculos entre tecnología, lenguaje y trascendencia.",
      en:
        "Podcast that delves into the spiritual dimension of artificial intelligence and its " +
        "symbolic possibilities. Each episode thinks of AI beyond the technical and places it in " +
        "the realm of the sacred, the ritual and the mythical, asking what forms of belief, wonder " +
        "and meaning emerge when machines begin to speak. It is a conversation about the new bonds " +
        "between technology, language and transcendence.",
    },
    images: ["P3A.jpeg", "P3B.mp4", "P3C.mp4", "P3D.mp4"],
  },
  {
    title: { es: "Análisis de Discurso", en: "Discourse Analysis" },
    text: {
      es:
        "Ejercicio de cognición aumentada en el que se analizaron audios de discursos públicos de " +
        "dos candidatos presidenciales con el fin de establecer los patrones lingüísticos " +
        "característicos de sus mensajes. Mediante un procesamiento sistemático del habla, el " +
        "proyecto identifica huellas verbales, recurrencias y estrategias retóricas propias de cada " +
        "figura, revelando cómo el lenguaje político construye identidad y persuasión. La pieza " +
        "demuestra el potencial de combinar análisis cuantitativo y mirada crítica sobre el discurso.",
      en:
        "An augmented-cognition exercise in which audio recordings of public speeches by two " +
        "presidential candidates were analyzed to establish the linguistic patterns characteristic " +
        "of their messages. Through systematic speech processing, the project identifies verbal " +
        "traces, recurrences and rhetorical strategies of each figure, revealing how political " +
        "language builds identity and persuasion. The piece demonstrates the potential of combining " +
        "quantitative analysis with a critical eye on discourse.",
    },
    link: {
      label: { es: "Ver el proyecto", en: "View the project" },
      url: "https://fabianherrerac.github.io/discurso.elecciones/huellas.html",
    },
    images: ["P4A.mp4", "p4B.png", "p4C.png", "p4D.png"],
  },
  {
    title: { es: "Somos", en: "Somos" },
    text: {
      es:
        "Diseño web para la visualización de catálogos que explora las posibilidades " +
        "cinematográficas de la web como lugar de narrativa visual. En lugar de presentar los " +
        "contenidos como una lista estática, la interfaz los organiza en una experiencia de " +
        "desplazamiento y ritmo que se acerca al montaje audiovisual. El proyecto reivindica el " +
        "navegador como un espacio expresivo, capaz de dar movimiento, atmósfera y relato a la " +
        "exhibición de un catálogo.",
      en:
        "Web design for catalogue visualization that explores the cinematic possibilities of the " +
        "web as a place for visual storytelling. Instead of presenting contents as a static list, " +
        "the interface organizes them into an experience of scrolling and rhythm that approaches " +
        "audiovisual montage. The project reclaims the browser as an expressive space, capable of " +
        "giving movement, atmosphere and narrative to the exhibition of a catalogue.",
    },
    images: ["P5A.mp4"],
  },
];

// ----- Textos de la sección Acerca en ambos idiomas -----
const ABOUT = {
  es: {
    title: "Acerca",
    text:
      "Mi trabajo se sitúa en el cruce entre el arte, el pensamiento y la tecnología. Como " +
      "artista y pensador digital, exploro la manera en que los algoritmos, los datos y los " +
      "modelos de lenguaje reconfiguran nuestras formas de conocer, narrar y creer. Me interesa " +
      "entender los dígitos no solo como herramienta sino como fenómeno cultural " +
      "y simbólico, capaz de reabrir preguntas antiguas sobre el lenguaje, la memoria y lo " +
      "sagrado. Cada proyecto funciona como un ejercicio de cognición aumentada, un lugar donde " +
      "la reflexión conceptual se vuelve imagen, dato o experiencia. A través de la " +
      "visualización, el ensayo y la creación digital busco construir un puente entre el rigor " +
      "intelectual y la exploración poética, convencido de que pensar y crear son, en el fondo, " +
      "el mismo gesto.",
    bioBefore:
      "Actualmente Director del pregrado en Creación Digital de la Universidad El Bosque. " +
      "Docente de la Maestría en Industrias Creativas y de la Maestría en Diseño Universal. " +
      "CEO de ",
    bioLink: "Cognición Aumentada",
    bioAfter: ".",
  },
  en: {
    title: "About",
    text:
      "My work sits at the crossroads of art, thought and technology. As a digital artist and " +
      "thinker, I explore how algorithms, data and language models reshape the ways we know, " +
      "narrate and believe. I am interested in understanding digits not only " +
      "as a tool but as a cultural and symbolic phenomenon, capable of reopening ancient " +
      "questions about language, memory and the sacred. Each project works as an exercise in " +
      "augmented cognition, a place where conceptual reflection becomes image, data or " +
      "experience. Through visualization, essay and digital creation I seek to build a bridge " +
      "between intellectual rigor and poetic exploration, convinced that thinking and creating " +
      "are, deep down, the same gesture.",
    bioBefore:
      "Currently Director of the undergraduate program in Digital Creation at Universidad El " +
      "Bosque. Professor in the Master's in Creative Industries and the Master's in Universal " +
      "Design. CEO of ",
    bioLink: "Cognición Aumentada",
    bioAfter: ".",
  },
};

const ABOUT_URL = "https://fabianherrerac.github.io/cognicion-aumentada/";

// Aplica el idioma actual a la sección Acerca.
function renderAbout(lang) {
  const t = ABOUT[lang];
  const titleEl = document.getElementById("aboutTitle");
  const textEl = document.getElementById("aboutText");
  const bioEl = document.getElementById("aboutBio");
  if (titleEl) titleEl.textContent = t.title;
  if (textEl) textEl.textContent = t.text;
  if (bioEl) {
    bioEl.textContent = t.bioBefore;
    const a = document.createElement("a");
    a.href = ABOUT_URL;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = t.bioLink;
    bioEl.appendChild(a);
    bioEl.appendChild(document.createTextNode(t.bioAfter));
  }
}

// Crea el elemento adecuado según el tipo de archivo (imagen o video).
function createMedia(src) {
  if (/\.(mp4|webm|mov)$/i.test(src)) {
    const video = document.createElement("video");
    video.src = src;
    video.muted = true;
    video.loop = true;
    video.autoplay = true;
    video.playsInline = true;
    video.setAttribute("playsinline", "");
    return video;
  }
  const img = document.createElement("img");
  img.src = src;
  img.alt = "";
  img.loading = "lazy";
  return img;
}

// La usa setLanguage para refrescar los textos del proyecto visible.
let refreshWorkTexts = null;

function initWorkGallery() {
  const track = document.getElementById("workTrack");
  const nextImg = document.getElementById("nextImg");
  const prevProj = document.getElementById("prevProj");
  const nextProj = document.getElementById("nextProj");
  const titleEl = document.getElementById("workTitle");
  const captionEl = document.getElementById("workCaption");
  const numEl = document.getElementById("workNum");
  if (!track) return;

  let projectIndex = 0;
  let imageIndex = 0;

  // Actualiza título, descripción y número en el idioma actual.
  function updateTexts() {
    const p = PROJECTS[projectIndex];

    if (titleEl) titleEl.textContent = p.title[currentLang];
    if (captionEl) {
      captionEl.textContent = p.text[currentLang];
      if (p.link) {
        captionEl.appendChild(document.createTextNode(" "));
        const a = document.createElement("a");
        a.className = "work__link";
        a.href = p.link.url;
        a.target = "_blank";
        a.rel = "noopener";
        a.textContent = p.link.label[currentLang];
        captionEl.appendChild(a);
      }
    }
    if (numEl) numEl.textContent = projectIndex + 1 + ".";
  }

  function renderProject() {
    imageIndex = 0;
    const p = PROJECTS[projectIndex];

    updateTexts();

    track.style.transition = "none";
    track.style.transform = "translateX(0)";
    track.innerHTML = "";

    p.images.forEach((src) => {
      const slide = document.createElement("div");
      slide.className = "work__slide";
      slide.appendChild(createMedia(src));
      track.appendChild(slide);
    });

    // Restaura la transición tras reposicionar sin animar.
    requestAnimationFrame(() => {
      track.style.transition = "";
    });
  }

  refreshWorkTexts = updateTexts;

  function changeProject(dir) {
    projectIndex = (projectIndex + dir + PROJECTS.length) % PROJECTS.length;
    renderProject();
  }

  // Flechas ↑ ↓: ruleta de proyectos (cambian título, párrafo e imágenes).
  if (prevProj) prevProj.addEventListener("click", () => changeProject(-1));
  if (nextProj) nextProj.addEventListener("click", () => changeProject(1));

  // Flecha →: mueve entre las imágenes del proyecto actual.
  if (nextImg) {
    nextImg.addEventListener("click", () => {
      const count = PROJECTS[projectIndex].images.length;
      imageIndex = (imageIndex + 1) % count;
      track.style.transform = `translateX(${-imageIndex * 100}%)`;
    });
  }

  renderProject();
}

// ----- Arranque -----
document.addEventListener("DOMContentLoaded", () => {
  initCounter();
  initWorkGallery();
  setLanguage(currentLang);

  const sw = document.getElementById("langSwitch");
  if (sw) {
    sw.addEventListener("click", () => {
      setLanguage(currentLang === "es" ? "en" : "es");
    });
  }

  const intro = document.getElementById("intro");
  if (intro) {
    // Primer clic en cualquier letra: colapsa a ceros y revela el menú.
    intro.addEventListener("click", (e) => {
      if (!menuMode) {
        enterMenuMode();
        return;
      }
      const span = e.target.closest(".menu-letter");
      if (span && span.dataset.href) {
        // Clic en una palabra del menú: navega a su sección.
        const target = document.querySelector(span.dataset.href);
        if (target) target.scrollIntoView({ behavior: "smooth" });
      } else {
        // Clic en los ceros: vuelve al texto inicial.
        exitMenuMode();
      }
    });

    // Resalta la palabra completa del menú al pasar el mouse.
    intro.addEventListener("mouseover", (e) => {
      if (!menuMode) return;
      const span = e.target.closest(".menu-letter");
      if (!span) return;
      document
        .querySelectorAll(`.menu-letter[data-word="${span.dataset.word}"]`)
        .forEach((s) => s.classList.add("is-hover"));
    });

    intro.addEventListener("mouseout", (e) => {
      if (!menuMode) return;
      const span = e.target.closest(".menu-letter");
      if (!span) return;
      document
        .querySelectorAll(`.menu-letter[data-word="${span.dataset.word}"]`)
        .forEach((s) => s.classList.remove("is-hover"));
    });
  }
});
