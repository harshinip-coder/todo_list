// Infinity Tasks - Landing page script
// Handles the mobile navigation menu only.
// Smooth scrolling is handled in CSS (scroll-behavior: smooth).

(function () {
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');

  // Stop if the elements are missing
  if (!toggle || !nav) {
    return;
  }

  // Open or close the mobile menu and update accessibility labels
  function setMenuOpen(isOpen) {
    nav.classList.toggle('is-open', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  }

  // Toggle the menu when the button is clicked
  toggle.addEventListener('click', function () {
    var isOpen = nav.classList.contains('is-open');
    setMenuOpen(!isOpen);
  });

  // Close the menu after a link is clicked (so the page can scroll to the section)
  nav.addEventListener('click', function (event) {
    if (event.target.closest('a')) {
      setMenuOpen(false);
    }
  });

  // Close the menu with the Escape key and return focus to the button
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      setMenuOpen(false);
      toggle.focus();
    }
  });

  // Close the menu when the screen becomes wide enough for the desktop nav
  var desktopQuery = window.matchMedia('(min-width: 768px)');
  desktopQuery.addEventListener('change', function (event) {
    if (event.matches) {
      setMenuOpen(false);
    }
  });
})();
