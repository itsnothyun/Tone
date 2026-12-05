(function (global) {
  'use strict';

  var Tone = global.ToneIcons;
  var reduced = global.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var boilTimer = null;
  var boiledCard = null;

  function signature(name) {
    var h = Tone.hash(name);
    return {
      direction: (h & 1) ? 1 : -1,
      angle: 4 + ((h >>> 1) & 11),
      scale: 1.06 + ((h >>> 5) & 15) / 160,
      squish: 0.92 + ((h >>> 9) & 15) / 190,
      lift: 3 + ((h >>> 13) & 7),
      duration: 680 + ((h >>> 17) & 255)
    };
  }

  function drawIn(svg, duration) {
    if (reduced) return;
    Array.prototype.forEach.call(svg.querySelectorAll('path'), function (path, index) {
      var length;
      try { length = path.getTotalLength(); } catch (error) { return; }
      if (!length) return;
      path.style.strokeDasharray = length + ' ' + length;
      path.style.strokeDashoffset = String(length);
      var animation = path.animate(
        [{ strokeDashoffset: length }, { strokeDashoffset: 0 }],
        { duration: Math.max(260, duration), delay: index * 22, easing: 'cubic-bezier(.22,.8,.3,1)', fill: 'forwards' }
      );
      animation.finished.then(function () {
        animation.cancel();
        path.style.strokeDasharray = '';
        path.style.strokeDashoffset = '';
      }).catch(function () {});
    });
  }

  function bounce(svg, sig) {
    if (reduced) return;
    svg.animate([
      { transform: 'rotate(0deg) scale(1) translateY(0)' },
      { transform: 'rotate(' + (sig.direction * sig.angle) + 'deg) scale(' + sig.scale + ') translateY(-' + sig.lift + 'px)', offset: 0.32 },
      { transform: 'rotate(' + (-sig.direction * sig.angle * 0.5) + 'deg) scale(' + sig.squish + ') translateY(0)', offset: 0.62 },
      { transform: 'rotate(' + (sig.direction * sig.angle * 0.18) + 'deg) scale(1.02)', offset: 0.84 },
      { transform: 'none' }
    ], { duration: sig.duration, easing: 'cubic-bezier(.2,.9,.25,1)' });
  }

  function stopBoil() {
    if (boilTimer) global.clearInterval(boilTimer);
    boilTimer = null;
    if (boiledCard) {
      var old = boiledCard.querySelector('svg');
      if (old) old.style.filter = '';
    }
    boiledCard = null;
  }

  function startBoil(card) {
    if (reduced) return;
    stopBoil();
    var svg = card.querySelector('svg');
    var turbulence = document.getElementById('tone-boil-turb');
    if (!svg || !turbulence) return;
    boiledCard = card;
    svg.style.filter = 'url(#tone-boil)';
    var frames = 0;
    var seed = 1;
    boilTimer = global.setInterval(function () {
      seed = (seed + 13) % 97;
      turbulence.setAttribute('seed', String(seed));
      if (++frames >= 22) stopBoil();
    }, 110);
  }

  function entrance(cards) {
    if (reduced) return;
    Array.prototype.forEach.call(cards, function (card, index) {
      card.animate([
        { opacity: 0, transform: 'translateY(10px) scale(.96)' },
        { opacity: 1, transform: 'none' }
      ], { duration: 420, delay: Math.min(index * 6, 800), easing: 'cubic-bezier(.2,.8,.3,1)' });
    });
  }

  function animate(card, name, strength) {
    var svg = card && card.querySelector('svg');
    if (!svg) return;
    var sig = signature(name);
    drawIn(svg, sig.duration * 0.72);
    bounce(svg, sig);
    Tone.play(name, card, strength);
    global.setTimeout(function () { Tone.play(name, card, strength * 0.28); }, Math.round(sig.duration * 0.42));
  }

  Tone.motion = {
    signature: signature,
    drawIn: drawIn,
    bounce: bounce,
    startBoil: startBoil,
    stopBoil: stopBoil,
    entrance: entrance,
    animate: animate,
    reduced: reduced
  };
})(window);
