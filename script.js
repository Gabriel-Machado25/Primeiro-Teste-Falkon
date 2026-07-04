/* =====================================================
   1. HEADER — encolhe/ganha fundo ao rolar
   Lógica: se o scroll passar de 40px, adiciona a classe
   .is-scrolled (o visual dela está todo no CSS).
===================================================== */
const header = document.getElementById("siteHeader");

function handleHeaderScroll() {
  header.classList.toggle("is-scrolled", window.scrollY > 40);
}
window.addEventListener("scroll", handleHeaderScroll);
handleHeaderScroll(); // roda uma vez ao carregar, caso a página já abra rolada


/* =====================================================
   2. GSAP + ScrollTrigger
===================================================== */
gsap.registerPlugin(ScrollTrigger);

/* --- Entrada do Hero: fade-in-up escalonado (staggered) ---
   Selecionamos todos os elementos marcados com [data-reveal]
   no HTML e animamos em sequência, um pouco depois do outro. */
gsap.to("[data-reveal]", {
  opacity: 1,
  y: 0,
  duration: 0.9,
  ease: "power3.out",
  stagger: 0.12, // atraso entre cada elemento revelado
  delay: 0.2,
});

/* --- Títulos e eyebrows de cada seção: fade-up ao entrar na tela ---
   Antes esses textos apareciam "prontos", sem movimento. Agora toda
   seção (serviços, parceiros, cta final) ganha a mesma revelação. */
gsap.utils.toArray(".scroll-reveal").forEach((el) => {
  gsap.to(el, {
    scrollTrigger: { trigger: el, start: "top 85%" },
    opacity: 1,
    y: 0,
    duration: 0.8,
    ease: "power2.out",
  });
});

/* --- Cards de serviço: revelação em cascata ao entrar na tela ---
   ScrollTrigger dispara a animação quando o topo do .card-grid
   chega a 80% da altura da viewport (ajuste "start" para calibrar). */
gsap.from(".card", {
  scrollTrigger: {
    trigger: ".card-grid",
    start: "top 80%",
  },
  y: 40,
  opacity: 0,
  duration: 0.7,
  ease: "power2.out",
  stagger: 0.15,
});


/* --- Parallax do fundo na seção Fundador ---
   scrub:true significa "a animação segue o scroll" em vez de
   disparar uma vez só: quando o usuário rola pra cima, ela
   também volta. yPercent move o fundo mais devagar que o
   conteúdo normal, criando a sensação de profundidade. */
gsap.to("[data-parallax]", {
  scrollTrigger: {
    trigger: ".founder",
    start: "top bottom",
    end: "bottom top",
    scrub: true,
  },
  yPercent: 20,
  ease: "none",
});


/* =====================================================
   3. EFEITO TILT 3D ao passar o mouse (reutilizável)
   Ideia: a inclinação depende de ONDE o mouse está dentro
   do elemento. Convertemos a posição do mouse (0 a largura/
   altura) em um ângulo de rotação pequeno (poucos graus).

   Escrevemos como uma função que recebe o elemento e o tilt
   máximo, em vez de copiar a mesma lógica pra cada seção —
   isso é o princípio DRY (Don't Repeat Yourself): a mesma
   regra de negócio, escrita uma única vez. */
function enableTilt(element, maxTilt = 6, scale = 1.02) {
  element.addEventListener("mousemove", (event) => {
    const rect = element.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const percentX = x / rect.width - 0.5;   // vai de -0.5 a 0.5
    const percentY = y / rect.height - 0.5;

    const rotateY = percentX * maxTilt * 2;  // eixo Y gira com o X do mouse
    const rotateX = -percentY * maxTilt * 2; // eixo X gira com o Y do mouse

    element.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${scale})`;
  });

  element.addEventListener("mouseleave", () => {
    element.style.transform = "perspective(800px) rotateX(0) rotateY(0) scale(1)";
  });
}

// Aplica nos cards de serviço (tilt mais forte, card pequeno)
document.querySelectorAll("[data-tilt]").forEach((card) => enableTilt(card, 6, 1.02));

// Aplica na moldura do fundador (tilt mais sutil, elemento maior).
// A borda decorativa (.founder-frame-deco) continua girando sozinha
// via CSS — só o container da foto reage ao mouse.
const founderFrame = document.getElementById("founderFrame");
if (founderFrame) enableTilt(founderFrame, 4, 1.0);


/* =====================================================
   4. WIDGET DE WHATSAPP
   Regra de negócio: o pop-up aparece sozinho 5s depois do
   carregamento (pra não ser invasivo assim que a página abre),
   mas se o usuário fechar no X, ele não deve insistir de novo
   na mesma visita — por isso guardamos essa decisão no
   sessionStorage (memória que dura só enquanto a aba tá aberta).
===================================================== */
const whatsappPopup = document.getElementById("whatsappPopup");
const whatsappToggle = document.getElementById("whatsappToggle");
const whatsappClose = document.getElementById("whatsappClose");
const DISMISS_KEY = "falkon_whatsapp_dismissed";

function showPopup() {
  whatsappPopup.classList.add("is-visible");
}
function hidePopup() {
  whatsappPopup.classList.remove("is-visible");
}

// Abertura automática, só se o usuário ainda não tiver fechado antes
if (!sessionStorage.getItem(DISMISS_KEY)) {
  setTimeout(showPopup, 5000);
}

// Botão redondo: alterna entre mostrar/esconder manualmente a qualquer momento
whatsappToggle.addEventListener("click", () => {
  whatsappPopup.classList.toggle("is-visible");
});

// Botão "X": esconde e memoriza a escolha (não insiste mais nesta sessão)
whatsappClose.addEventListener("click", () => {
  hidePopup();
  sessionStorage.setItem(DISMISS_KEY, "true");
});


/* =====================================================
   5. FORMULÁRIO — feedback simples ao enviar
   OBS: aqui é só um placeholder. Depois isso pode virar uma
   chamada real (fetch) para um backend, WhatsApp ou serviço
   de e-mail (ex: Formspree, EmailJS) quando o cliente definir.
===================================================== */
const contactForm = document.getElementById("contactForm");

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  // EDITAR: aqui entra a integração real de envio (API, WhatsApp, etc.)
  alert("Mensagem recebida! Em breve entramos em contato.");
  contactForm.reset();
});
