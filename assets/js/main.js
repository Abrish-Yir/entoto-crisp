/*=============== ENTOTO CRISP - MAIN JS ===============*/
/*=============== SHOW MENU ===============*/
const showMenu = (toggleId, navId) => {
   const toggle = document.getElementById(toggleId),
         nav = document.getElementById(navId);

   if (toggle && nav) {
      toggle.addEventListener('click', () => {
         nav.classList.add('show-menu');
      });
   }
};
showMenu('nav-toggle', 'nav-menu');

/*=============== REMOVE MENU MOBILE ===============*/
const navClose = document.getElementById('nav-close');
const navMenu = document.getElementById('nav-menu');

if (navClose && navMenu) {
   navClose.addEventListener('click', () => {
      navMenu.classList.remove('show-menu');
   });
}

const navLinks = document.querySelectorAll('.nav__link');

navLinks.forEach(link => {
   link.addEventListener('click', () => {
      if (navMenu) {
         navMenu.classList.remove('show-menu');
      }
   });
});

/*=============== ADD SHADOW HEADER ===============*/
const header = document.getElementById('header');

const shadowHeader = () => {
   if (header) {
      header.classList.toggle('shadow-header', window.scrollY > 10);
   }
};
shadowHeader();
window.addEventListener('scroll', shadowHeader);

/*=============== SHOW SCROLL UP ===============*/
const scrollUp = () => {
   const scrollUpBtn = document.getElementById('scroll-up');
   if (scrollUpBtn) {
      if (window.scrollY >= 350) {
         scrollUpBtn.classList.add('show-scroll');
      } else {
         scrollUpBtn.classList.remove('show-scroll');
      }
   }
};
window.addEventListener('scroll', scrollUp);

/*=============== SCROLL SECTIONS ACTIVE LINK ===============*/
const sections = document.querySelectorAll('section[id]');

const scrollActive = () => {
   const scrollY = window.pageYOffset;

   sections.forEach(current => {
      const sectionHeight = current.offsetHeight,
            sectionTop = current.offsetTop - 58,
            sectionId = current.getAttribute('id'),
            sectionsClass = document.querySelector('.nav__list a[href*="' + sectionId + '"]');

      if (sectionsClass) {
         if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
            sectionsClass.classList.add('active-link');
         } else {
            sectionsClass.classList.remove('active-link');
         }
      }
   });
};
window.addEventListener('scroll', scrollActive);

/*=============== SCROLL REVEAL ANIMATION ===============*/
if (typeof ScrollReveal !== 'undefined') {
   const sr = ScrollReveal({
      origin: 'top',
      distance: '60px',
      duration: 1400,
      delay: 200,
      reset: true
   });

   /* Hero reveals from below so nothing is ever pushed above the top edge */
   const srHero = ScrollReveal({
      origin: 'bottom',
      distance: '36px',
      duration: 1400,
      delay: 200,
      reset: true
   });

   sr.reveal('.section__title, .about__data, .order__grid, .combo__content, .contact__info, .footer__content', {});
   sr.reveal('.about__img, .contact__content', { delay: 350 });
   sr.reveal('.about__data .button', { delay: 500 });
   srHero.reveal('.home__title', {});
   srHero.reveal('.home__description, .home__img', { delay: 350 });
   srHero.reveal('.home__content .button', { delay: 500 });
}
