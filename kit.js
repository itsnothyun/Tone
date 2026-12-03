(function (global) {
  'use strict';

  var catalog = global.UNIQUE_ICONS_CATALOG;
  var foley = global.Foley;
  var matita = global.SketchIcons;
  var aliases = (matita && matita.ALIASES) || {};
  var specs = {};

  function hash(text) {
    var h = 2166136261;
    for (var i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function resolve(name) {
    if (matita && matita.icons && matita.icons[name]) return name;
    return aliases[name] || name;
  }

  function search(query) {
    var q = String(query || '').trim().toLowerCase();
    if (!q) return catalog.icons.slice();
    var terms = q.split(/\s+/);
    return catalog.icons.filter(function (entry) {
      var haystack = (entry.name + ' ' + entry.keywords.join(' ')).toLowerCase();
      return terms.every(function (term) { return haystack.indexOf(term) !== -1; });
    });
  }

  function svg(name, options) {
    var glyph = matita && matita.icons && matita.icons[resolve(name)];
    return glyph ? matita.toSvg(glyph, options || {}) : '';
  }

  var materials = {
    brass: { ratios: [1, 2.76, 5.4, 8.93], gains: [1, 0.42, 0.18, 0.07], wave: 'triangle', decay: 0.88 },
    glass: { ratios: [1, 2.33, 4.22, 7.1], gains: [1, 0.35, 0.2, 0.09], wave: 'sine', decay: 0.92 },
    wood: { ratios: [1, 1.98, 3.01, 4.12], gains: [1, 0.5, 0.22, 0.08], wave: 'triangle', decay: 0.72 },
    paper: { ratios: [1, 1.62, 2.41], gains: [1, 0.34, 0.14], wave: 'triangle', decay: 0.58 },
    cloth: { ratios: [1, 1.51], gains: [1, 0.3], wave: 'sine', decay: 0.5 }
  };

  var materialRules = [
    [/bell|alarm|ring|notification|chime|bells/, 'brass'],
    [/glass|crystal|diamond|gem|mirror|window|shine|sparkle/, 'glass'],
    [/paper|file|document|book|text|note|page|mail|clipboard|receipt/, 'paper'],
    [/home|house|building|door|table|chair|tree|leaf|wooden/, 'wood'],
    [/cloud|wind|air|smoke|flag|feather|cloth|shirt|umbrella/, 'cloth']
  ];

  var materialNames = ['brass', 'glass', 'wood', 'paper', 'cloth'];

  var roles = [
    [/bell|alarm|ring|notification|alert|warning|error|denied/, { id: 'alert', pitch: 430, length: 0.36, send: 0.2 }],
    [/success|check|done|complete|confirm|valid|milestone|award|trophy/, { id: 'confirm', pitch: 310, length: 0.28, send: 0.17 }],
    [/heart|star|gift|party|celebrat/, { id: 'celebrate', pitch: 520, length: 0.32, send: 0.19 }],
    [/arrow|chevron|move|next|back|navigation|swipe|rotate|refresh|undo|redo/, { id: 'motion', pitch: 250, length: 0.24, send: 0.12 }],
    [/play|music|volume|sound|audio|headphones|mic/, { id: 'tone', pitch: 340, length: 0.3, send: 0.18 }],
    [/settings|gear|cog|tool|sliders|toggle|switch|latch|lock|key|shield/, { id: 'mechanical', pitch: 210, length: 0.22, send: 0.1 }],
    [/search|find|scan|zoom|eye|view|filter/, { id: 'probe', pitch: 390, length: 0.26, send: 0.16 }]
  ];

  var meta = {};

  function roleFor(name) {
    for (var i = 0; i < roles.length; i++) {
      if (roles[i][0].test(name)) return roles[i][1];
    }
    return { id: 'touch', pitch: 270, length: 0.22, send: 0.12 };
  }

  function materialFor(name, h) {
    for (var i = 0; i < materialRules.length; i++) {
      if (materialRules[i][0].test(name)) return materialRules[i][1];
    }
    return materialNames[h % materialNames.length];
  }

  function cueFor(name) {
    return roleFor(name).id;
  }

  function uniqueSpec(name) {
    if (specs[name]) return specs[name];
    var h = hash(name);
    var role = roleFor(name);
    var materialName = materialFor(name, h);
    var material = materials[materialName];
    var level = 0.92 + ((((h >>> 9) & 15) / 15) * 0.16);
    var length = role.length * (0.9 + (((h >>> 13) & 15) / 15) * 0.25);
    var base = role.pitch * (0.85 + (((h >>> 17) & 15) / 15) * 0.3) * (1 + ((((h >>> 3) & 63) - 31.5) / 1000));
    var bodyFrequency = 170 + ((h >>> 5) % 160);
    var send = role.send;

    var spec = [
      {
        kind: 'noise', at: 0, filter: 'bandpass', f: 2200 + (h % 1800), f2: null,
        glide: 0.08, q: 0.8 + (((h >>> 21) & 7) / 7), a: 0.005,
        d: 0.028 + (((h >>> 25) & 15) / 15) * 0.02, peak: 0.1 * level, send: 0.06
      },
      {
        kind: 'tone', at: 0.005, wave: material.wave, f: bodyFrequency, f2: bodyFrequency * 0.87,
        glide: 0.05, a: 0.006, d: 0.14 + (((h >>> 11) & 15) / 15) * 0.07,
        peak: 0.17 * level, send: send * 0.6
      }
    ];

    material.ratios.forEach(function (ratio, index) {
      spec.push({
        kind: 'tone',
        at: 0.008 + index * 0.004,
        wave: index % 2 ? 'sine' : material.wave,
        f: base * ratio * (1 + ((((h >>> (index * 4 + 1)) & 15) - 7.5) / 700)),
        f2: null,
        glide: 0.035,
        a: 0.007,
        d: Math.max(0.06, length * material.decay * Math.pow(0.84, index)),
        peak: 0.15 * material.gains[index] * level,
        send: send
      });
    });

    spec.push({
      kind: 'tone', at: Math.round(length * 0.42 * 1000) / 1000, wave: material.wave,
      f: base * 1.5, f2: null, glide: 0.06, a: 0.006,
      d: length * 0.45, peak: 0.055 * level, send: send
    });
    spec.push({
      kind: 'noise', at: 0.01, filter: 'highpass', f: 2400 + ((h >>> 7) % 1200), f2: null,
      glide: 0.02, q: 0.7, a: 0.01,
      d: 0.07 + (((h >>> 19) & 15) / 15) * 0.05, peak: 0.025 * level, send: send * 1.2
    });

    specs[name] = foley.normalizeSpec(spec);
    meta[name] = {
      material: materialName,
      role: role.id,
      duration: Math.round(length * 1000),
      layers: specs[name].length,
      seed: h
    };
    return specs[name];
  }

  function specMeta(name) {
    uniqueSpec(name);
    return meta[name];
  }

  function positionFor(element) {
    var rect = element.getBoundingClientRect();
    var x = ((rect.left + rect.width / 2) / global.innerWidth - 0.5) * 1.6;
    var y = ((rect.top + rect.height / 2) / global.innerHeight - 0.5) * 0.12;
    return [Number(x.toFixed(3)), Number(y.toFixed(3)), -0.5];
  }

  function play(name, element, strength) {
    if (!foley || !element) return;
    return foley.playSpec(uniqueSpec(name), {
      id: name,
      pos: positionFor(element),
      volume: strength == null ? 0.75 : strength
    });
  }

  global.UniqueIcons = {
    name: catalog.name,
    version: '1.0.0',
    source: catalog.source,
    icons: catalog.icons,
    search: search,
    svg: svg,
    hash: hash,
    cueFor: cueFor,
    uniqueSpec: uniqueSpec,
    specMeta: specMeta,
    play: play,
    foley: foley
  };
})(window);
