(function (T) {
  'use strict';
  if (!T) return console.warn('[Traversee] activities.js doit être chargé après traversee.js');

  function L(obj, lang) {
    return obj[lang] != null ? obj[lang] : obj.fr;
  }

  var museumData = [];
  function setMuseumData(items) {
    museumData = Array.isArray(items)
      ? items.filter(function (item) {
          return (
            item &&
            typeof item.id === 'string' &&
            item.name &&
            typeof item.name.fr === 'string' &&
            typeof item.name.en === 'string' &&
            item.summary &&
            typeof item.summary.fr === 'string' &&
            typeof item.summary.en === 'string' &&
            Number.isInteger(item.year) &&
            item.year >= 2006 &&
            item.year <= 2046 &&
            typeof item.category === 'string'
          );
        })
      : [];
  }
  T.setMuseumData = setMuseumData;

  function museumName(item, lang) {
    var name = L(item.name, lang) || item.name.fr;
    return item.year >= 2027 && item.year <= 2046
      ? name + ' · ' + L({ fr: 'fiction futuriste', en: 'futuristic fiction' }, lang)
      : name;
  }

  function quizEngine(opts) {
    return function mount(el, api) {
      var s = { list: opts.makeQuestions(api).slice(0, opts.size), i: 0, score: 0, picked: null, done: false, record: false };

      function render() {
        var lang = api.lang();
        var t = api.t;
        if (s.done) {
          var max = s.list.length;
          var ratio = s.score / max;
          var medal = ratio === 1 ? 'trophy' : ratio >= 0.7 ? 'medal' : ratio >= 0.4 ? 'award' : 'star';
          el.innerHTML =
            '<div class="tsm-end">' +
            '<p class="tsm-big">' + api.icon(medal) + '</p>' +
            '<h3>' + api.esc(t('tsm.quiz.end', { s: s.score, m: max })) + '</h3>' +
            '<p>' + api.esc(t(ratio >= 0.7 ? 'tsm.quiz.great' : 'tsm.quiz.good')) + '</p>' +
            (s.record ? '<p class="tsm-record">' + api.icon('star') + '<strong>' + api.esc(t('tsm.quiz.record')) + '</strong></p>' : '') +
            '<div class="tsm-row">' +
            '<button type="button" class="tsm-btn tsm-btn-primary" data-act="again">' + api.icon('rotate-ccw') + api.esc(t('tsm.again')) + '</button>' +
            '<button type="button" class="tsm-btn" data-act="menu">' + api.icon('dices') + api.esc(t('tsm.other')) + '</button>' +
            '</div></div>';
          return;
        }
        var q = s.list[s.i];
        var answers = q.answers(lang);
        var html =
          '<div class="tsm-q-meta"><span>' + api.esc(t('tsm.quiz.q', { n: s.i + 1, m: s.list.length })) + '</span><span class="tsm-score">' + api.icon('star') + s.score + '</span></div>' +
          '<div class="tsm-q-progress"><span style="width:' + Math.round((s.i / s.list.length) * 100) + '%"></span></div>' +
          (q.emoji ? '<p class="tsm-q-emoji">' + api.icon(q.emoji) + '</p>' : '') +
          '<p class="tsm-q-text" id="tsm-q-text">' + api.esc(q.q(lang)) + '</p>' +
          '<div class="tsm-answers" role="group" aria-labelledby="tsm-q-text">' +
          answers
            .map(function (a, k) {
              var cls = '';
              if (s.picked !== null) {
                if (k === q.correct) cls = ' is-good';
                else if (k === s.picked) cls = ' is-bad';
              }
              return (
                '<button type="button" class="tsm-answer' + cls + '" data-act="pick" data-k="' + k + '"' + (s.picked !== null ? ' disabled' : '') + '>' +
                String.fromCharCode(65 + k) + '. ' + api.esc(a) +
                '</button>'
              );
            })
            .join('') +
          '</div>';
        if (s.picked !== null) {
          var good = s.picked === q.correct;
          html +=
            '<div class="tsm-feedback" role="status"><strong>' + (good ? api.icon('circle-check') + api.esc(t('tsm.quiz.yes')) : api.icon('circle-x') + api.esc(t('tsm.quiz.no', { a: answers[q.correct] }))) + '</strong>' +
            (q.fact ? api.esc(q.fact(lang)) : '') +
            '</div>' +
            '<div class="tsm-row" style="margin-top:12px;justify-content:flex-end">' +
            '<button type="button" class="tsm-btn tsm-btn-primary" data-act="next">' + api.esc(t(s.i + 1 < s.list.length ? 'tsm.next' : 'tsm.finish')) + api.icon('arrow-right') + '</button>' +
            '</div>';
        }
        el.innerHTML = html;
        var f = el.querySelector(s.picked !== null ? '[data-act=next]' : '.tsm-answer');
        if (f) f.focus();
      }

      function onClick(e) {
        var b = e.target.closest('[data-act]');
        if (!b) return;
        var act = b.getAttribute('data-act');
        if (act === 'pick' && s.picked === null) {
          s.picked = Number(b.getAttribute('data-k'));
          if (s.picked === s.list[s.i].correct) s.score++;
          render();
        } else if (act === 'next') {
          s.i++;
          s.picked = null;
          if (s.i >= s.list.length) {
            s.done = true;
            s.record = api.saveScore(opts.id, s.score, s.list.length);
          }
          render();
        } else if (act === 'again') {
          s = { list: opts.makeQuestions(api).slice(0, opts.size), i: 0, score: 0, picked: null, done: false, record: false };
          render();
        } else if (act === 'menu') {
          api.back();
        }
      }
      el.addEventListener('click', onClick);
      render();
      return {
        render: render,
        destroy: function () {
          el.removeEventListener('click', onClick);
        },
      };
    };
  }

  var QUIZ = [
    {
      e: 'train-front-tunnel',
      q: { fr: 'En quelle année le Tunnel sous la Manche a-t-il ouvert ?', en: 'In which year did the Channel Tunnel open?' },
      a: [['1984', '1984'], ['1994', '1994'], ['2004', '2004'], ['1974', '1974']],
      c: 1,
      f: { fr: 'Il a été inauguré en 1994 et relie la France et le Royaume-Uni.', en: 'It opened in 1994, linking France and the United Kingdom.' },
    },
    {
      e: 'ruler',
      q: { fr: 'Quelle est la longueur totale du Tunnel ?', en: 'How long is the Channel Tunnel in total?' },
      a: [['Environ 5 km', 'About 5 km'], ['Environ 50 km', 'About 50 km'], ['Environ 150 km', 'About 150 km'], ['Environ 500 km', 'About 500 km']],
      c: 1,
      f: { fr: 'Environ 50 km, dont près de 38 km sous la mer : la plus longue portion sous-marine au monde.', en: 'About 50 km, nearly 38 km of it under the sea: the longest undersea section in the world.' },
    },
    {
      e: 'timer',
      q: { fr: 'Combien de temps dure la traversée en LeShuttle ?', en: 'How long does the LeShuttle crossing take?' },
      a: [['Environ 35 minutes', 'About 35 minutes'], ['Environ 2 heures', 'About 2 hours'], ['Environ 10 minutes', 'About 10 minutes'], ['Environ 5 heures', 'About 5 hours']],
      c: 0,
      f: { fr: 'Environ 35 minutes, juste le temps d’un quiz en famille !', en: 'About 35 minutes, just enough time for a family quiz!' },
    },
    {
      e: 'smartphone',
      q: { fr: 'En quelle année le premier iPhone a-t-il été présenté ?', en: 'In which year was the first iPhone unveiled?' },
      a: [['2001', '2001'], ['2007', '2007'], ['2012', '2012'], ['1999', '1999']],
      c: 1,
      f: { fr: 'En 2007 : il a popularisé le smartphone à écran tactile.', en: 'In 2007: it made touchscreen smartphones mainstream.' },
    },
    {
      e: 'dna',
      q: { fr: 'À quoi sert l’outil CRISPR-Cas9, récompensé par le prix Nobel en 2020 ?', en: 'What is CRISPR-Cas9, awarded the Nobel Prize in 2020, used for?' },
      a: [['Modifier l’ADN', 'Editing DNA'], ['Observer les étoiles', 'Watching stars'], ['Produire de l’électricité', 'Making electricity'], ['Compresser des vidéos', 'Compressing videos']],
      c: 0,
      f: { fr: 'Ce « ciseau génétique » a valu le Nobel de chimie à Emmanuelle Charpentier et Jennifer Doudna.', en: 'These “genetic scissors” won Emmanuelle Charpentier and Jennifer Doudna the Nobel Prize in Chemistry.' },
    },
    {
      e: 'atom',
      q: { fr: 'Quelle particule a été découverte au CERN en 2012 ?', en: 'Which particle was discovered at CERN in 2012?' },
      a: [['Le boson de Higgs', 'The Higgs boson'], ['L’électron', 'The electron'], ['Le photon', 'The photon'], ['Le neutron', 'The neutron']],
      c: 0,
      f: { fr: 'Le boson de Higgs, prédit dès 1964, a été observé au Grand collisionneur de hadrons.', en: 'The Higgs boson, predicted in 1964, was observed at the Large Hadron Collider.' },
    },
    {
      e: 'satellite',
      q: { fr: 'Sur quoi le petit robot Philae s’est-il posé en 2014 ?', en: 'Where did the little Philae lander touch down in 2014?' },
      a: [['Sur Mars', 'On Mars'], ['Sur la Lune', 'On the Moon'], ['Sur une comète', 'On a comet'], ['Sur Vénus', 'On Venus']],
      c: 2,
      f: { fr: 'Sur la comète 67P/Tchourioumov-Guérassimenko : une première dans l’histoire.', en: 'On comet 67P/Churyumov–Gerasimenko: a first in history.' },
    },
    {
      e: 'audio-waveform',
      q: { fr: 'Qu’ont détecté pour la première fois les chercheurs de LIGO en 2015 ?', en: 'What did LIGO researchers detect for the first time in 2015?' },
      a: [['Des ondes gravitationnelles', 'Gravitational waves'], ['Une nouvelle planète', 'A new planet'], ['De l’eau sur la Lune', 'Water on the Moon'], ['Un trou dans la couche d’ozone', 'A hole in the ozone layer']],
      c: 0,
      f: { fr: 'Ces « vibrations de l’espace-temps », prédites par Einstein, venaient de deux trous noirs qui fusionnaient.', en: 'These “ripples in spacetime”, predicted by Einstein, came from two merging black holes.' },
    },
    {
      e: 'aperture',
      q: { fr: 'Quelle image historique a été dévoilée en 2019 ?', en: 'What historic image was revealed in 2019?' },
      a: [['La première photo d’un trou noir', 'The first picture of a black hole'], ['La face cachée de la Lune', 'The far side of the Moon'], ['Un atome seul', 'A single atom'], ['Le centre de la Terre', 'The centre of the Earth']],
      c: 0,
      f: { fr: 'Le télescope Event Horizon a photographié l’ombre du trou noir de la galaxie M87.', en: 'The Event Horizon Telescope imaged the shadow of the black hole in galaxy M87.' },
    },
    {
      e: 'telescope',
      q: { fr: 'Quel grand télescope spatial a été lancé en décembre 2021 ?', en: 'Which large space telescope was launched in December 2021?' },
      a: [['Hubble', 'Hubble'], ['James Webb', 'James Webb'], ['Kepler', 'Kepler'], ['Galileo', 'Galileo']],
      c: 1,
      f: { fr: 'Le télescope James Webb observe l’Univers en infrarouge depuis 1,5 million de km de la Terre.', en: 'The James Webb telescope observes the Universe in infrared from 1.5 million km away.' },
    },
    {
      e: 'gauge',
      q: { fr: 'Quel record un TGV a-t-il battu en France en 2007 ?', en: 'What record did a French TGV set in 2007?' },
      a: [['574,8 km/h', '574.8 km/h'], ['320 km/h', '320 km/h'], ['1 000 km/h', '1,000 km/h'], ['220 km/h', '220 km/h']],
      c: 0,
      f: { fr: 'Le 3 avril 2007, le TGV « V150 » a atteint 574,8 km/h : record du monde sur rail classique.', en: 'On 3 April 2007, the “V150” TGV hit 574.8 km/h: the world record for a conventional train.' },
    },
    {
      e: 'syringe',
      q: { fr: 'Quelle technologie a permis les premiers vaccins contre la Covid-19 fin 2020 ?', en: 'Which technology enabled the first Covid-19 vaccines in late 2020?' },
      a: [['L’ARN messager', 'Messenger RNA'], ['Les rayons X', 'X-rays'], ['Le laser', 'Lasers'], ['La 5G', '5G']],
      c: 0,
      f: { fr: 'L’ARN messager donne à nos cellules la « recette » pour se défendre. Katalin Karikó et Drew Weissman ont reçu le Nobel en 2023 pour ces travaux.', en: 'Messenger RNA gives our cells the “recipe” to defend themselves. Katalin Karikó and Drew Weissman won the 2023 Nobel Prize for this work.' },
    },
  ];

  var quizActivity = {
    id: 'quiz',
    icon: 'brain',
    title: 'tsm.quiz.title',
    desc: 'tsm.quiz.desc',
    mount: quizEngine({
      id: 'quiz',
      size: 8,
      makeQuestions: function (api) {
        var questions = api.shuffle(QUIZ).map(function (it) {
          var order = api.shuffle([0, 1, 2, 3]);
          return {
            emoji: it.e,
            q: function (lang) {
              return L(it.q, lang);
            },
            answers: function (lang) {
              var idx = lang === 'en' ? 1 : 0;
              return order.map(function (o) {
                return it.a[o][idx];
              });
            },
            correct: order.indexOf(it.c),
            fact: function (lang) {
              return L(it.f, lang);
            },
          };
        });
        museumData.forEach(function (item) {
          var years = [item.year];
          for (var year = 2006; year <= 2046 && years.length < 4; year++) {
            if (year !== item.year) years.push(year);
          }
          var choices = api.shuffle(years);
          questions.push({
            q: function (lang) {
              return L(
                {
                  fr: 'En quelle année se situe « ' + museumName(item, lang) + ' » ?',
                  en: 'Which year is “' + museumName(item, lang) + '” from?',
                },
                lang
              );
            },
            answers: function () {
              return choices.map(String);
            },
            correct: choices.indexOf(item.year),
            fact: function (lang) {
              return L(item.summary, lang);
            },
          });
        });
        return api.shuffle(questions);
      },
    }),
  };

  var WORDS = [
    ['train-front', 'le train', 'the train'],
    ['waves', 'la mer', 'the sea'],
    ['car', 'la voiture', 'the car'],
    ['luggage', 'la valise', 'the suitcase'],
    ['ticket', 'le billet', 'the ticket'],
    ['map', 'la carte', 'the map'],
    ['sandwich', 'le sandwich', 'the sandwich'],
    ['sun', 'le soleil', 'the sun'],
    ['cloud-rain', 'la pluie', 'the rain'],
    ['fish', 'le poisson', 'the fish'],
    ['castle', 'le château', 'the castle'],
    ['telescope', 'le télescope', 'the telescope'],
    ['rocket', 'la fusée', 'the rocket'],
    ['bot', 'le robot', 'the robot'],
    ['moon', 'la lune', 'the moon'],
    ['key', 'la clé', 'the key'],
    ['hand', 'bonjour', 'hello'],
    ['heart-handshake', 'merci', 'thank you'],
    ['apple', 'la pomme', 'the apple'],
    ['dog', 'le chien', 'the dog'],
  ];

  var bilingualActivity = {
    id: 'bilingue',
    icon: 'languages',
    title: 'tsm.bil.title',
    desc: 'tsm.bil.desc',
    mount: quizEngine({
      id: 'bilingue',
      size: 8,
      makeQuestions: function (api) {
        return api.shuffle(WORDS).map(function (w) {
          var others = api.shuffle(
            WORDS.filter(function (x) {
              return x !== w;
            })
          ).slice(0, 3);
          var opts = api.shuffle([w].concat(others));
          return {
            emoji: w[0],
            q: function (lang) {
              return lang === 'en' ? api.t('tsm.bil.q.en', { w: w[2] }) : api.t('tsm.bil.q.fr', { w: w[1] });
            },
            answers: function (lang) {
              return opts.map(function (o) {
                return lang === 'en' ? o[1] : o[2];
              });
            },
            correct: opts.indexOf(w),
            fact: function (lang) {
              return 'FR : ' + w[1] + '  ·  EN : ' + w[2];
            },
          };
        });
      },
    }),
  };

  var PAIRS = [
    ['smartphone', 'Smartphone', 'Smartphone'],
    ['dna', 'CRISPR', 'CRISPR'],
    ['telescope', 'Télescope James Webb', 'James Webb Telescope'],
    ['rocket', 'Fusée réutilisable', 'Reusable rocket'],
    ['syringe', 'Vaccin ARNm', 'mRNA vaccine'],
    ['bot', 'Intelligence artificielle', 'Artificial intelligence'],
    ['train-front-tunnel', 'Tunnel sous la Manche', 'Channel Tunnel'],
    ['sun', 'Énergie solaire', 'Solar power'],
  ];

  function museumMemoryPairs() {
    if (!museumData.length) return PAIRS;
    var historical = museumData.filter(function (item) {
      return item.year < 2027;
    }).slice(0, 4);
    var future = museumData.filter(function (item) {
      return item.year >= 2027 && item.year <= 2046;
    }).slice(0, 4);
    var selected = historical.concat(future);
    if (selected.length < 4) selected = museumData.slice(0, 8);
    return selected.slice(0, 8).map(function (item) {
      var icons = { ecology: 'leaf', health: 'heart-pulse', tech: 'cpu', society: 'users' };
      return [icons[item.category] || 'sparkles', item.name.fr, item.name.en, item.year];
    });
  }

  var memoryActivity = {
    id: 'memory',
    icon: 'layout-grid',
    title: 'tsm.mem.title',
    desc: 'tsm.mem.desc',
    mount: function (el, api) {
      var pairs = museumMemoryPairs();
      var s;
      var lock = false;
      var timers = [];
      function reset() {
        var deck = [];
        pairs.forEach(function (p, i) {
          deck.push({ pair: i, open: false, done: false });
          deck.push({ pair: i, open: false, done: false });
        });
        s = { deck: api.shuffle(deck), first: null, moves: 0, found: 0, start: Date.now(), end: null, record: false };
      }
      function render() {
        var t = api.t;
        var lang = api.lang();
        if (s.end) {
          var secs = Math.round((s.end - s.start) / 1000);
          el.innerHTML =
            '<div class="tsm-end"><p class="tsm-big">' + api.icon('party-popper') + '</p>' +
            '<h3>' + api.esc(t('tsm.mem.win')) + '</h3>' +
            '<p>' + api.esc(t('tsm.mem.stats', { m: s.moves, s: secs })) + '</p>' +
            (s.record ? '<p class="tsm-record">' + api.icon('star') + '<strong>' + api.esc(t('tsm.quiz.record')) + '</strong></p>' : '') +
            '<div class="tsm-row"><button type="button" class="tsm-btn tsm-btn-primary" data-act="again">' + api.icon('rotate-ccw') + api.esc(t('tsm.again')) + '</button>' +
            '<button type="button" class="tsm-btn" data-act="menu">' + api.icon('dices') + api.esc(t('tsm.other')) + '</button></div></div>';
          return;
        }
        el.innerHTML =
          '<div class="tsm-q-meta"><span>' + api.esc(t('tsm.mem.help')) + '</span><span>' + api.esc(t('tsm.mem.count', { f: s.found, m: pairs.length, c: s.moves })) + '</span></div>' +
          '<div class="tsm-memory">' +
          s.deck
            .map(function (c, i) {
              var p = pairs[c.pair];
              var label = lang === 'en' ? p[2] : p[1];
              var future = p[3] >= 2027 && p[3] <= 2046;
              var shown = c.open || c.done;
              return (
                '<button type="button" class="tsm-card' + (c.open ? ' is-open' : '') + (c.done ? ' is-done' : '') + '" data-act="flip" data-i="' + i + '"' +
                ' aria-label="' + api.esc(shown ? label : t('tsm.mem.hidden', { n: i + 1 })) + '"' + (c.done ? ' disabled' : '') + '>' +
                '<span class="tsm-card-inner"><span class="tsm-card-face tsm-card-back" aria-hidden="true">' + api.icon('train-front-tunnel') + '</span>' +
                '<span class="tsm-card-face tsm-card-front" aria-hidden="true"><b>' + api.icon(p[0]) + '</b><small>' + api.esc(label) + '</small>' +
                (future ? '<small class="tsm-museum-tag" data-i18n="tsm.museum.futureTag">' + api.esc(t('tsm.museum.futureTag')) + '</small>' : '') +
                '</span></span>' +
                '</button>'
              );
            })
            .join('') +
          '</div>';
      }
      function flip(i) {
        var c = s.deck[i];
        if (lock || c.open || c.done) return;
        c.open = true;
        if (s.first === null) {
          s.first = i;
          render();
          focusCard(i);
          return;
        }
        s.moves++;
        var a = s.deck[s.first];
        if (a.pair === c.pair) {
          a.done = c.done = true;
          a.open = c.open = false;
          s.first = null;
          s.found++;
          if (s.found === pairs.length) {
            s.end = Date.now();
            s.record = api.saveScore('memory', pairs.length * 3 - Math.max(0, s.moves - pairs.length), pairs.length * 3);
          }
          render();
          focusCard(i);
        } else {
          lock = true;
          render();
          focusCard(i);
          var firstIdx = s.first;
          timers.push(
            setTimeout(function () {
              s.deck[firstIdx].open = false;
              c.open = false;
              s.first = null;
              lock = false;
              render();
              focusCard(i);
            }, 900)
          );
        }
      }
      function focusCard(i) {
        var b = el.querySelector('[data-i="' + i + '"]');
        if (b && !b.disabled) b.focus();
      }
      function onClick(e) {
        var b = e.target.closest('[data-act]');
        if (!b) return;
        var act = b.getAttribute('data-act');
        if (act === 'flip') flip(Number(b.getAttribute('data-i')));
        else if (act === 'again') {
          reset();
          render();
        } else if (act === 'menu') api.back();
      }
      reset();
      el.addEventListener('click', onClick);
      render();
      return {
        render: render,
        destroy: function () {
          el.removeEventListener('click', onClick);
          timers.forEach(clearTimeout);
        },
      };
    },
  };

  var hunt = null; 

  function stopHunt() {
    if (!hunt) return;
    hunt.tokens.forEach(function (tk) {
      if (tk.parentNode) tk.parentNode.removeChild(tk);
    });
    if (hunt.pill && hunt.pill.parentNode) hunt.pill.parentNode.removeChild(hunt.pill);
    if (hunt.unsub) hunt.unsub();
    clearInterval(hunt.watch);
    hunt = null;
  }

  function startHunt(api) {
    stopHunt();
    var cfg = api.config();
    var candidates = Array.prototype.slice.call(document.querySelectorAll(cfg.treasureSelector)).filter(function (el) {
      if (el.closest('#tsm-root')) return false;
      var r = el.getBoundingClientRect();
      return r.width > 40 && r.height > 10 && el.offsetParent !== null;
    });
    if (!candidates.length) return 0;

    var picked = [];
    var pool = api.shuffle(candidates);
    var count = Math.min(cfg.treasureCount || 5, pool.length);
    var step = candidates.length / count;
    for (var k = 0; k < count; k++) {
      var cand = candidates[Math.min(candidates.length - 1, Math.floor(k * step + Math.random() * step))];
      if (picked.indexOf(cand) === -1) picked.push(cand);
    }
    for (var j = 0; picked.length < count && j < pool.length; j++) {
      if (picked.indexOf(pool[j]) === -1) picked.push(pool[j]);
    }

    hunt = { tokens: [], found: 0, total: picked.length, pill: null, start: Date.now() };
    picked.forEach(function (host, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tsm-treasure';
      b.innerHTML = api.icon('luggage');
      b.setAttribute('aria-label', api.t('tsm.hunt.token'));
      b.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (b.classList.contains('is-found')) return;
        b.classList.add('is-found');
        hunt.found++;
        setTimeout(function () {
          if (b.parentNode) b.parentNode.removeChild(b);
        }, 500);
        updatePill(api);
        if (hunt.found >= hunt.total) {
          var secs = Math.round((Date.now() - hunt.start) / 1000);
          api.saveScore('hunt', hunt.total, hunt.total);
          api.toast({ icon: 'trophy', title: api.t('tsm.hunt.win'), text: api.t('tsm.hunt.win.d', { s: secs }), tone: 'arrive' });
          stopHunt();
        } else {
          api.toast({ icon: 'luggage', title: api.t('tsm.hunt.found', { f: hunt.found, m: hunt.total }), text: '', tone: 'family', duration: 2500 });
        }
      });
      host.appendChild(b);
      hunt.tokens.push(b);
    });

    var pill = document.createElement('div');
    pill.className = 'tsm-hunt-pill';
    pill.setAttribute('role', 'status');
    api.root().appendChild(pill);
    hunt.pill = pill;
    hunt.unsub = T.on('lang', function () {
      updatePill(api);
      hunt &&
        hunt.tokens.forEach(function (tk) {
          tk.setAttribute('aria-label', api.t('tsm.hunt.token'));
        });
    });
    pill.addEventListener('click', function (e) {
      if (e.target.closest('[data-hunt-stop]')) stopHunt();
    });
    updatePill(api);

    hunt.watch = setInterval(function () {
      if (!hunt) return;
      hunt.tokens.forEach(function (tk) {
        if (tk.isConnected || tk.classList.contains('is-found')) return;
        var spots = Array.prototype.slice.call(document.querySelectorAll(cfg.treasureSelector)).filter(function (el) {
          return !el.closest('#tsm-root') && el.offsetParent !== null && !el.querySelector('.tsm-treasure');
        });
        if (spots.length) spots[Math.floor(Math.random() * spots.length)].appendChild(tk);
      });
    }, 800);
    return hunt.total;
  }

  function updatePill(api) {
    if (!hunt || !hunt.pill) return;
    hunt.pill.innerHTML =
      api.icon('luggage') + '<span>' + api.esc(api.t('tsm.hunt.pill', { f: hunt.found, m: hunt.total })) + '</span>' +
      '<button type="button" data-hunt-stop aria-label="' + api.esc(api.t('tsm.hunt.stop')) + '">' + api.icon('x') + '</button>';
  }

  var huntActivity = {
    id: 'hunt',
    icon: 'luggage',
    title: 'tsm.hunt.title',
    desc: 'tsm.hunt.desc',
    mount: function (el, api) {
      var inst = { keepAlive: false };
      function render() {
        var t = api.t;
        el.innerHTML =
          '<div class="tsm-end">' +
          '<p class="tsm-big">' + api.icon('luggage') + '</p>' +
          '<h3>' + api.esc(t('tsm.hunt.title')) + '</h3>' +
          '<p>' + api.esc(t('tsm.hunt.rules', { n: api.config().treasureCount || 5 })) + '</p>' +
          (hunt ? '<p><strong>' + api.esc(t('tsm.hunt.pill', { f: hunt.found, m: hunt.total })) + '</strong></p>' : '') +
          '<div class="tsm-row">' +
          '<button type="button" class="tsm-btn tsm-btn-primary" data-act="go">' + api.esc(t(hunt ? 'tsm.hunt.continue' : 'tsm.hunt.go')) + '</button>' +
          (hunt ? '<button type="button" class="tsm-btn" data-act="restart">' + api.icon('rotate-ccw') + api.esc(t('tsm.again')) + '</button>' : '') +
          '</div></div>';
      }
      function onClick(e) {
        var b = e.target.closest('[data-act]');
        if (!b) return;
        var act = b.getAttribute('data-act');
        if (act === 'restart' || (act === 'go' && !hunt)) {
          var n = startHunt(api);
          if (!n) {
            api.toast({ icon: 'info', title: api.t('tsm.hunt.none'), text: '', tone: 'degraded' });
            return;
          }
        }
        inst.keepAlive = true;
        api.close();
        if (hunt && hunt.tokens[0]) {
          try {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } catch (err) {}
        }
      }
      el.addEventListener('click', onClick);
      render();
      inst.render = render;
      inst.destroy = function () {
        el.removeEventListener('click', onClick);
      };
      return inst;
    },
  };

  var translations = {
    fr: {
      'tsm.again': 'Rejouer',
      'tsm.other': 'Autre jeu',
      'tsm.next': 'Suivant',
      'tsm.finish': 'Voir mon score',
      'tsm.quiz.title': 'Quiz : souvenirs du futur',
      'tsm.quiz.desc': '8 questions sur les grandes découvertes et le Tunnel.',
      'tsm.quiz.q': 'Question {n} / {m}',
      'tsm.quiz.yes': 'Bravo, bonne réponse !',
      'tsm.quiz.no': 'Raté ! La bonne réponse : {a}.',
      'tsm.quiz.end': 'Score : {s} / {m}',
      'tsm.quiz.great': 'Impressionnant, vous êtes de vrais explorateurs du futur !',
      'tsm.quiz.good': 'Joli voyage ! Rejouez pour battre votre record.',
      'tsm.quiz.record': 'Nouveau record !',
      'tsm.bil.title': 'Défi bilingue',
      'tsm.bil.desc': 'Traduisez les mots du voyage (français ⇄ anglais).',
      'tsm.bil.q.fr': 'Comment dit-on « {w} » en anglais ?',
      'tsm.bil.q.en': 'How do you say “{w}” in French?',
      'tsm.mem.title': 'Mémoire des inventions',
      'tsm.mem.desc': 'Retrouvez les 8 paires d’inventions qui ont changé le monde.',
      'tsm.museum.futureTag': 'fiction futuriste',
      'tsm.mem.help': 'Retournez deux cartes identiques.',
      'tsm.mem.count': 'Paires {f}/{m} · Coups {c}',
      'tsm.mem.hidden': 'Carte cachée {n}',
      'tsm.mem.win': 'Toutes les paires sont trouvées !',
      'tsm.mem.stats': '{m} coups en {s} secondes.',
      'tsm.hunt.title': 'Chasse aux valises',
      'tsm.hunt.desc': 'Des valises sont cachées dans le musée. Trouvez-les toutes !',
      'tsm.hunt.rules': '{n} valises se sont cachées dans les pages du musée. Fermez cette fenêtre, faites défiler et cliquez sur chacune d’elles.',
      'tsm.hunt.go': 'C’est parti !',
      'tsm.hunt.continue': 'Continuer à chercher',
      'tsm.hunt.pill': 'Valises : {f} / {m}',
      'tsm.hunt.stop': 'Arrêter la chasse',
      'tsm.hunt.token': 'Valise cachée : cliquez pour la récupérer',
      'tsm.hunt.found': 'Valise trouvée ! {f} / {m}',
      'tsm.hunt.win': 'Toutes les valises sont retrouvées !',
      'tsm.hunt.win.d': 'Bravo, en {s} secondes.',
      'tsm.hunt.none': 'Pas d’endroit où cacher les valises sur cette page.',
    },
    en: {
      'tsm.again': 'Play again',
      'tsm.other': 'Another game',
      'tsm.next': 'Next',
      'tsm.finish': 'See my score',
      'tsm.quiz.title': 'Quiz: memories of the future',
      'tsm.quiz.desc': '8 questions about great discoveries and the Tunnel.',
      'tsm.quiz.q': 'Question {n} / {m}',
      'tsm.quiz.yes': 'Well done, that’s right!',
      'tsm.quiz.no': 'Not quite! The right answer: {a}.',
      'tsm.quiz.end': 'Score: {s} / {m}',
      'tsm.quiz.great': 'Impressive, you are true explorers of the future!',
      'tsm.quiz.good': 'Nice trip! Play again to beat your best score.',
      'tsm.quiz.record': 'New best score!',
      'tsm.bil.title': 'Bilingual challenge',
      'tsm.bil.desc': 'Translate travel words (French ⇄ English).',
      'tsm.bil.q.fr': 'Comment dit-on « {w} » en anglais ?',
      'tsm.bil.q.en': 'How do you say “{w}” in French?',
      'tsm.mem.title': 'Inventions memory',
      'tsm.mem.desc': 'Match the 8 pairs of inventions that changed the world.',
      'tsm.museum.futureTag': 'futuristic fiction',
      'tsm.mem.help': 'Flip two matching cards.',
      'tsm.mem.count': 'Pairs {f}/{m} · Moves {c}',
      'tsm.mem.hidden': 'Hidden card {n}',
      'tsm.mem.win': 'All pairs found!',
      'tsm.mem.stats': '{m} moves in {s} seconds.',
      'tsm.hunt.title': 'Suitcase hunt',
      'tsm.hunt.desc': 'Suitcases are hidden in the museum. Find them all!',
      'tsm.hunt.rules': '{n} suitcases are hiding in the museum pages. Close this window, scroll around and click each one.',
      'tsm.hunt.go': 'Let’s go!',
      'tsm.hunt.continue': 'Keep looking',
      'tsm.hunt.pill': 'Suitcases: {f} / {m}',
      'tsm.hunt.stop': 'Stop the hunt',
      'tsm.hunt.token': 'Hidden suitcase: click to collect it',
      'tsm.hunt.found': 'Suitcase found! {f} / {m}',
      'tsm.hunt.win': 'All suitcases found!',
      'tsm.hunt.win.d': 'Well done, in {s} seconds.',
      'tsm.hunt.none': 'Nowhere to hide suitcases on this page.',
    },
  };

  T.addTranslations(translations);
  T.registerActivity(quizActivity);
  T.registerActivity(bilingualActivity);
  T.registerActivity(memoryActivity);
  T.registerActivity(huntActivity);
})(window.Traversee);
