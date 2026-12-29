// Page d'accueil du site : redirige vers la langue du navigateur (sinon la langue par défaut).
(function () {
  var d = document.documentElement, langs = (d.getAttribute('data-langs') || 'fr').split(','), def = d.getAttribute('data-default') || langs[0];
  var n = ((navigator.languages && navigator.languages[0]) || navigator.language || def).toLowerCase().slice(0, 2);
  location.replace((langs.indexOf(n) > -1 ? n : def) + '/');
})();
