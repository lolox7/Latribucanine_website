// animations.js
document.addEventListener("DOMContentLoaded", () => {
    // Sélectionne toutes les sections
    const sections = document.querySelectorAll("section");

    // Crée un observateur pour détecter quand une section entre dans l'écran
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible"); // ajoute la classe visible
            }
        });
    }, { threshold: 0.1 }); // 10% de la section visible pour déclencher

    // Observe chaque section
    sections.forEach(section => observer.observe(section));
});

// =======================
// 📌 ACCORDÉON FAQ
// =======================

// On récupère tous les boutons de questions
const faqQuestions = document.querySelectorAll(".faq-question");

faqQuestions.forEach(question => {

    // Quand on clique sur une question
    question.addEventListener("click", () => {

        // On bascule la classe active (pour changer + → -)
        question.classList.toggle("active");

        // La div suivante est la réponse
        const answer = question.nextElementSibling;

        // Si déjà open : fermer
        if (answer.style.maxHeight) {
            answer.style.maxHeight = null;
        }
        // Sinon ouvrir (scrollHeight = hauteur réelle du contenu)
        else {
            answer.style.maxHeight = answer.scrollHeight + "px";
        }
    });
});

// =======================
// 📊 SUIVI GA4 : clics téléphone / mail / CTA de réservation
// =======================
document.addEventListener("DOMContentLoaded", () => {
    if (typeof gtag !== "function") return;

    document.querySelectorAll('a[href^="tel:"]').forEach(link => {
        link.addEventListener("click", () => {
            gtag('event', 'phone_click', { link_url: link.getAttribute('href') });
        });
    });

    document.querySelectorAll('a[href^="mailto:"]').forEach(link => {
        link.addEventListener("click", () => {
            gtag('event', 'email_click', { link_url: link.getAttribute('href') });
        });
    });

    document.querySelectorAll('a.btn--primary[href="contact.html"]').forEach(link => {
        link.addEventListener("click", () => {
            gtag('event', 'cta_reservation_click', { link_text: link.textContent.trim() });
        });
    });
});

// =======================
// 📌 CARROUSEL D'AVIS
// =======================
// Défile d'une carte toutes les 5 s, revient au début après la dernière.
// Pause au survol, au focus clavier, onglet caché, et après un geste de l'utilisateur.
// Pas de défilement auto si l'utilisateur a demandé moins d'animations.
document.querySelectorAll("[data-carrousel]").forEach(carrousel => {
    const piste = carrousel.querySelector(".avis-container--carrousel");
    const prec = carrousel.querySelector("[data-carrousel-prev]");
    const suiv = carrousel.querySelector("[data-carrousel-next]");
    if (!piste) return;

    const DELAI = 5000;
    const animReduite = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let minuteur = null;
    let enPause = false;

    // Largeur d'un pas = largeur d'une carte + écart
    const pas = () => {
        const carte = piste.querySelector(".avis");
        const ecart = parseFloat(getComputedStyle(piste).columnGap) || 0;
        return carte ? carte.offsetWidth + ecart : piste.clientWidth;
    };
    const finAtteinte = () => piste.scrollLeft + piste.clientWidth >= piste.scrollWidth - 5;

    const avancer = () => {
        if (finAtteinte()) piste.scrollTo({ left: 0 });
        else piste.scrollBy({ left: pas() });
    };
    const reculer = () => {
        if (piste.scrollLeft <= 5) piste.scrollTo({ left: piste.scrollWidth });
        else piste.scrollBy({ left: -pas() });
    };

    const arreter = () => { clearInterval(minuteur); minuteur = null; };
    const demarrer = () => {
        arreter();
        if (!animReduite && !enPause && !document.hidden) minuteur = setInterval(avancer, DELAI);
    };

    suiv?.addEventListener("click", () => { avancer(); demarrer(); });
    prec?.addEventListener("click", () => { reculer(); demarrer(); });

    carrousel.addEventListener("mouseenter", () => { enPause = true; arreter(); });
    carrousel.addEventListener("mouseleave", () => { enPause = false; demarrer(); });
    carrousel.addEventListener("focusin", () => { enPause = true; arreter(); });
    carrousel.addEventListener("focusout", () => { enPause = false; demarrer(); });
    piste.addEventListener("touchstart", arreter, { passive: true });
    piste.addEventListener("touchend", demarrer, { passive: true });
    piste.addEventListener("keydown", e => {
        if (e.key === "ArrowRight") { e.preventDefault(); avancer(); }
        if (e.key === "ArrowLeft") { e.preventDefault(); reculer(); }
    });
    document.addEventListener("visibilitychange", () => document.hidden ? arreter() : demarrer());

    demarrer();
});
