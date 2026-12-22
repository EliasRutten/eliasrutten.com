/* QW-2 (22 Dec 2026) · the handheld (console.css): the one part the box did not have, a small “Support” key in the status row, now that the
   sheet it stood on is folded. It uses the story's own support handler (.supnow). */
(function () {
  'use strict';
  function put() {
    var bar = document.getElementById('bar'), next = document.getElementById('next'); if (!bar || !next) { setTimeout(put, 200); return; }
    var b = document.createElement('button'); b.type = 'button'; b.id = 'hh-sup'; b.className = 'supnow'; b.setAttribute('data-sup', 'sheet');
    b.title = 'Support this map: a word from the guide on what it cost, with Substack, Buy me a coffee and Share'; b.textContent = 'Support'; bar.insertBefore(b, next);
  }
  put();
})();
