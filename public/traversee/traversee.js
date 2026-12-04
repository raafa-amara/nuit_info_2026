(function (window, document) {
  'use strict';

  if (window.Traversee) return; // déjà chargé

  var nativeFetch = window.fetch ? window.fetch.bind(window) : null;

  var ICONS = {"train-front":"<path d=\"M8 3.1V7a4 4 0 0 0 8 0V3.1\"/><path d=\"m9 15-1-1\"/><path d=\"m15 15 1-1\"/><path d=\"M9 19c-2.8 0-5-2.2-5-5v-4a8 8 0 0 1 16 0v4c0 2.8-2.2 5-5 5Z\"/><path d=\"m8 19-2 3\"/><path d=\"m16 19 2 3\"/>","train-front-tunnel":"<path d=\"M2 22V12a10 10 0 1 1 20 0v10\"/><path d=\"M15 6.8v1.4a3 2.8 0 1 1-6 0V6.8\"/><path d=\"M10 15h.01\"/><path d=\"M14 15h.01\"/><path d=\"M10 19a4 4 0 0 1-4-4v-3a6 6 0 1 1 12 0v3a4 4 0 0 1-4 4Z\"/><path d=\"m9 19-2 3\"/><path d=\"m15 19 2 3\"/>","waves":"<path d=\"M2 12q2.5 2 5 0t5 0 5 0 5 0\"/><path d=\"M2 19q2.5 2 5 0t5 0 5 0 5 0\"/><path d=\"M2 5q2.5 2 5 0t5 0 5 0 5 0\"/>","moon":"<path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\"/>","sun":"<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2\"/><path d=\"M12 20v2\"/><path d=\"m4.93 4.93 1.41 1.41\"/><path d=\"m17.66 17.66 1.41 1.41\"/><path d=\"M2 12h2\"/><path d=\"M20 12h2\"/><path d=\"m6.34 17.66-1.41 1.41\"/><path d=\"m19.07 4.93-1.41 1.41\"/>","dices":"<rect width=\"12\" height=\"12\" x=\"2\" y=\"10\" rx=\"2\" ry=\"2\"/><path d=\"m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6\"/><path d=\"M6 18h.01\"/><path d=\"M10 14h.01\"/><path d=\"M15 6h.01\"/><path d=\"M18 9h.01\"/>","wifi":"<path d=\"M12 20h.01\"/><path d=\"M2 8.82a15 15 0 0 1 20 0\"/><path d=\"M5 12.859a10 10 0 0 1 14 0\"/><path d=\"M8.5 16.429a5 5 0 0 1 7 0\"/>","wifi-low":"<path d=\"M12 20h.01\"/><path d=\"M8.5 16.429a5 5 0 0 1 7 0\"/>","wifi-off":"<path d=\"M12 20h.01\"/><path d=\"M8.5 16.429a5 5 0 0 1 7 0\"/><path d=\"M5 12.859a10 10 0 0 1 5.17-2.69\"/><path d=\"M19 12.859a10 10 0 0 0-2.007-1.523\"/><path d=\"M2 8.82a15 15 0 0 1 4.177-2.643\"/><path d=\"M22 8.82a15 15 0 0 0-11.288-3.764\"/><path d=\"m2 2 20 20\"/>","cloud-upload":"<path d=\"M12 13v8\"/><path d=\"M5 16.75A7 7 0 1 1 15.71 9h1.79a4.5 4.5 0 0 1 1.5 8.742\"/><path d=\"m9 16 3-3 3 3\"/>","circle-check":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m16 9-5.5 5.5L8 12\"/>","x":"<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>","settings":"<path d=\"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>","languages":"<path d=\"m5 8 6 6\"/><path d=\"m4 14 6-6 2-3\"/><path d=\"M2 5h12\"/><path d=\"M7 2h1\"/><path d=\"m22 22-5-10-5 10\"/><path d=\"M14 18h6\"/>","refresh-cw":"<path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\"/><path d=\"M21 3v5h-5\"/><path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\"/><path d=\"M8 16H3v5\"/>","play":"<path d=\"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z\"/>","circle-stop":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><rect x=\"9\" y=\"9\" width=\"6\" height=\"6\" rx=\"1\"/>","triangle-alert":"<path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\"/><path d=\"M12 9v4\"/><path d=\"M12 17h.01\"/>","info":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 16v-4\"/><path d=\"M12 8h.01\"/>","trophy":"<path d=\"M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2\"/><path d=\"M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2\"/><path d=\"M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3\"/><path d=\"M4 22h16\"/><path d=\"M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z\"/><path d=\"M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3\"/>","medal":"<path d=\"M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15\"/><path d=\"M11 12 5.12 2.2\"/><path d=\"m13 12 5.88-9.8\"/><path d=\"M8 7h8\"/><circle cx=\"12\" cy=\"17\" r=\"5\"/><path d=\"M12 18v-2h-.5\"/>","award":"<path d=\"m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526\"/><circle cx=\"12\" cy=\"8\" r=\"6\"/>","star":"<path d=\"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z\"/>","brain":"<path d=\"M12 18V5\"/><path d=\"M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4\"/><path d=\"M17.707 6.294A3 3 0 1 0 12 5a3 3 0 1 0-5.707 1.294\"/><path d=\"M17.996 5.125a4 4 0 0 1 2.526 5.77\"/><path d=\"M18 18a4 4 0 0 0 2-7.465\"/><path d=\"M19.967 17.482a4 4 0 1 1-7.967.517 4 4 0 1 1-7.967-.517\"/><path d=\"M6 18a4 4 0 0 1-2-7.465\"/><path d=\"M6.004 5.125a4 4 0 0 0-2.526 5.77\"/>","layout-grid":"<rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"14\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"14\" y=\"14\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\"/>","luggage":"<path d=\"M6 20a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2\"/><path d=\"M8 18V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v14\"/><path d=\"M10 20h4\"/><circle cx=\"16\" cy=\"20\" r=\"2\"/><circle cx=\"8\" cy=\"20\" r=\"2\"/>","search":"<path d=\"m21 21-4.34-4.34\"/><circle cx=\"11\" cy=\"11\" r=\"8\"/>","arrow-left":"<path d=\"m12 19-7-7 7-7\"/><path d=\"M19 12H5\"/>","arrow-right":"<path d=\"M5 12h14\"/><path d=\"m12 5 7 7-7 7\"/>","rotate-ccw":"<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"/><path d=\"M3 3v5h5\"/>","party-popper":"<path d=\"M10 2.015a3 3 0 0 1 .836 3.216\"/><path d=\"M14.53 8.849c0-.798.37-1.596 1.755-1.596 1.126 0 1.855-.515 1.855-1.684C18.153 2.948 20.6 2 22 2\"/><path d=\"M15 2h.01\"/><path d=\"M21 16h.01\"/><path d=\"M22 11.764a3 3 0 0 0-4.246.247\"/><path d=\"M22 7h.01\"/><path d=\"M3.828 15.828 8.13 20.13\"/><path d=\"m5.46 11.462 7.001 7\"/><path d=\"M6 3h.01\"/><path d=\"M6.591 8.465a1 1 0 0 1 1.585-.249l7.595 7.454a1 1 0 0 1-.341 1.646l-12.134 4.68A1 1 0 0 1 2 20.713L6.54 8.579z\"/>","clock":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 6v6l4 2\"/>","flag":"<path d=\"M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528\"/>","id-card":"<path d=\"M13 19a4 4 0 0 0-8 0\"/><path d=\"M16 10h2\"/><path d=\"M16 14h2\"/><circle cx=\"9\" cy=\"12\" r=\"3\"/><rect x=\"2\" y=\"5\" width=\"20\" height=\"14\" rx=\"2\"/>","sunrise":"<path d=\"M12 3v6\"/><path d=\"M16 17a4 4 0 0 0-8 0\"/><path d=\"m19.07 9.93-1.41 1.41\"/><path d=\"M2 17h2\"/><path d=\"M20 17h2\"/><path d=\"M22 21H2\"/><path d=\"m4.93 9.93 1.41 1.41\"/><path d=\"m9 6 3-3 3 3\"/>","ticket":"<path d=\"M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z\"/><path d=\"M13 5v2\"/><path d=\"M13 17v2\"/><path d=\"M13 11v2\"/>","users":"<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/><path d=\"M16 3.128a4 4 0 0 1 0 7.744\"/><path d=\"M22 21v-2a4 4 0 0 0-3-3.87\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/>","history":"<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"/><path d=\"M3 3v5h5\"/><path d=\"M12 7v5l4 2\"/>","landmark":"<path d=\"M10 18v-7\"/><path d=\"M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z\"/><path d=\"M14 18v-7\"/><path d=\"M18 18v-7\"/><path d=\"M3 22h18\"/><path d=\"M6 18v-7\"/>","heart-pulse":"<path d=\"M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5\"/><path d=\"M3.22 13H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27\"/>","orbit":"<path d=\"M20.341 6.484A10 10 0 0 1 10.266 21.85\"/><path d=\"M3.659 17.516A10 10 0 0 1 13.74 2.152\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/><circle cx=\"19\" cy=\"5\" r=\"2\"/><circle cx=\"5\" cy=\"19\" r=\"2\"/>","cpu":"<path d=\"M12 20v2\"/><path d=\"M12 2v2\"/><path d=\"M17 20v2\"/><path d=\"M17 2v2\"/><path d=\"M2 12h2\"/><path d=\"M2 17h2\"/><path d=\"M2 7h2\"/><path d=\"M20 12h2\"/><path d=\"M20 17h2\"/><path d=\"M20 7h2\"/><path d=\"M7 20v2\"/><path d=\"M7 2v2\"/><rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"2\"/><rect x=\"8\" y=\"8\" width=\"8\" height=\"8\" rx=\"1\"/>","leaf":"<path d=\"M11 20a10 10 0 0 0 10-10 25.9 25.9 0 0 0-1.04-7.281 1 1 0 0 0-1.755-.325C15.833 5.5 13 5.5 9.8 6.1A7 7 0 0 0 11 20\"/><path d=\"M2 21a5 5 0 0 1 2.911-4.544C7.613 15.212 8.351 15.24 11 13\"/>","sparkles":"<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\"/><path d=\"M20 2v4\"/><path d=\"M22 4h-4\"/><circle cx=\"4\" cy=\"20\" r=\"2\"/>","book-open":"<path d=\"M12 5v16\"/><path d=\"M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z\"/>","send":"<path d=\"M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z\"/><path d=\"M20.7 3.3 9.34 14.66\"/>","smartphone":"<rect x=\"6\" y=\"2\" width=\"12\" height=\"20\" rx=\"2\" ry=\"2\"/><path d=\"M12 18h.01\"/>","gauge":"<path d=\"m12 14 4-4\"/><path d=\"M3.34 19a10 10 0 1 1 17.32 0\"/>","atom":"<circle cx=\"12\" cy=\"12\" r=\"1\"/><path d=\"M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5\"/><path d=\"M15.7 15.7c4.52-4.54 6.54-9.87 4.5-11.9-2.03-2.04-7.36-.02-11.9 4.5-4.52 4.54-6.54 9.87-4.5 11.9 2.03 2.04 7.36.02 11.9-4.5\"/>","dna":"<path d=\"m10 16 1.5 1.5\"/><path d=\"m14 8-1.5-1.5\"/><path d=\"M15 2c-1.798 1.998-2.518 3.995-2.807 5.993\"/><path d=\"m16.5 10.5 1 1\"/><path d=\"m17 6-2.891-2.891\"/><path d=\"M2 15c6.667-6 13.333 0 20-6\"/><path d=\"m20 9 .891.891\"/><path d=\"M3.109 14.109 4 15\"/><path d=\"m6.5 12.5 1 1\"/><path d=\"m7 18 2.891 2.891\"/><path d=\"M9 22c1.798-1.998 2.518-3.995 2.807-5.993\"/>","satellite":"<path d=\"m13.5 6.5-3.148-3.148a1.205 1.205 0 0 0-1.704 0L6.352 5.648a1.205 1.205 0 0 0 0 1.704L9.5 10.5\"/><path d=\"M16.5 7.5 19 5\"/><path d=\"m17.5 10.5 3.148 3.148a1.205 1.205 0 0 1 0 1.704l-2.296 2.296a1.205 1.205 0 0 1-1.704 0L13.5 14.5\"/><path d=\"M9 21a6 6 0 0 0-6-6\"/><path d=\"M9.352 10.648a1.205 1.205 0 0 0 0 1.704l2.296 2.296a1.205 1.205 0 0 0 1.704 0l4.296-4.296a1.205 1.205 0 0 0 0-1.704l-2.296-2.296a1.205 1.205 0 0 0-1.704 0z\"/>","audio-waveform":"<path d=\"M2 13a2 2 0 0 0 2-2V7a2 2 0 0 1 4 0v13a2 2 0 0 0 4 0V4a2 2 0 0 1 4 0v13a2 2 0 0 0 4 0v-4a2 2 0 0 1 2-2\"/>","rocket":"<path d=\"M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5\"/><path d=\"M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09\"/><path d=\"M9 12a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.4 22.4 0 0 1-4 2z\"/><path d=\"M9 12H4s.55-3.03 2-4c1.62-1.08 5 .05 5 .05\"/>","aperture":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m14.31 8 5.74 9.94\"/><path d=\"M9.69 8h11.48\"/><path d=\"m7.38 12 5.74-9.94\"/><path d=\"M9.69 16 3.95 6.06\"/><path d=\"M14.31 16H2.83\"/><path d=\"m16.62 12-5.74 9.94\"/>","syringe":"<path d=\"m18 2 4 4\"/><path d=\"m17 7 3-3\"/><path d=\"M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5\"/><path d=\"m9 11 4 4\"/><path d=\"m5 19-3 3\"/><path d=\"m14 4 6 6\"/>","flask-conical":"<path d=\"M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2\"/><path d=\"M6.453 15h11.094\"/><path d=\"M8.5 2h7\"/>","telescope":"<path d=\"m10.065 12.493-6.18 1.318a.934.934 0 0 1-1.108-.702l-.537-2.15a1.07 1.07 0 0 1 .691-1.265l13.504-4.44\"/><path d=\"m13.56 11.747 4.332-.924\"/><path d=\"m16 21-3.105-6.21\"/><path d=\"M16.485 5.94a2 2 0 0 1 1.455-2.425l1.09-.272a1 1 0 0 1 1.212.727l1.515 6.06a1 1 0 0 1-.727 1.213l-1.09.272a2 2 0 0 1-2.425-1.455z\"/><path d=\"m6.158 8.633 1.114 4.456\"/><path d=\"m8 21 3.105-6.21\"/><circle cx=\"12\" cy=\"13\" r=\"2\"/>","zap":"<path d=\"M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z\"/>","shield":"<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/>","battery-charging":"<path d=\"m11 7-3 5h4l-3 5\"/><path d=\"M14.856 6H16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.935\"/><path d=\"M22 14v-4\"/><path d=\"M5.14 18H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2.936\"/>","fish":"<path d=\"M6.5 12c.94-3.46 4.94-6 8.5-6s6.06 2.54 7 6c-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6\"/><path d=\"M18 12v.5\"/><path d=\"M16 17.93a9.77 9.77 0 0 1 0-11.86\"/><path d=\"M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33\"/><path d=\"M10.46 7.26C10.2 5.88 9.17 4.24 8 3h5.8a2 2 0 0 1 1.98 1.67l.23 1.4\"/><path d=\"m16.01 17.93-.23 1.4A2 2 0 0 1 13.8 21H9.5a5.96 5.96 0 0 0 1.49-3.98\"/>","moon-star":"<path d=\"M18 5h4\"/><path d=\"M20 3v4\"/><path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\"/>","car":"<path d=\"M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2\"/><circle cx=\"7\" cy=\"17\" r=\"2\"/><path d=\"M9 17h6\"/><circle cx=\"17\" cy=\"17\" r=\"2\"/>","map":"<path d=\"M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z\"/><path d=\"M15 5.764v15\"/><path d=\"M9 3.236v15\"/>","sandwich":"<path d=\"m2.37 11.223 8.372-6.777a2 2 0 0 1 2.516 0l8.371 6.777\"/><path d=\"M21 15a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-5.25\"/><path d=\"M3 15a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h9\"/><path d=\"m6.67 15 6.13 4.6a2 2 0 0 0 2.8-.4l3.15-4.2\"/><rect width=\"20\" height=\"4\" x=\"2\" y=\"11\" rx=\"1\"/>","cloud-rain":"<path d=\"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242\"/><path d=\"M16 14v6\"/><path d=\"M8 14v6\"/><path d=\"M12 16v6\"/>","castle":"<path d=\"M10 5V3\"/><path d=\"M14 5V3\"/><path d=\"M15 21v-3a3 3 0 0 0-6 0v3\"/><path d=\"M18 3v8\"/><path d=\"M18 5H6\"/><path d=\"M22 11H2\"/><path d=\"M22 9v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9\"/><path d=\"M6 3v8\"/>","bot":"<path d=\"M12 8V4H8\"/><rect width=\"16\" height=\"12\" x=\"4\" y=\"8\" rx=\"2\"/><path d=\"M2 14h2\"/><path d=\"M20 14h2\"/><path d=\"M15 13v2\"/><path d=\"M9 13v2\"/>","key":"<path d=\"m2 21 9.6-9.6\"/><path d=\"m7.5 15.5 2.3 2.3a1 1 0 0 1 0 1.4l-2.1 2.1a1 1 0 0 1-1.4 0L4 19\"/><circle cx=\"15.5\" cy=\"7.5\" r=\"5.5\"/>","hand":"<path d=\"M18 11V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2\"/><path d=\"M14 10V4a2 2 0 0 0-2-2 2 2 0 0 0-2 2v2\"/><path d=\"M10 10.5V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2v8\"/><path d=\"M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15\"/>","heart-handshake":"<path d=\"M19.414 14.414C21 12.828 22 11.5 22 9.5a5.5 5.5 0 0 0-9.591-3.676.6.6 0 0 1-.818.001A5.5 5.5 0 0 0 2 9.5c0 2.3 1.5 4 3 5.5l5.535 5.362a2 2 0 0 0 2.879.052 2.12 2.12 0 0 0-.004-3 2.124 2.124 0 1 0 3-3 2.124 2.124 0 0 0 3.004 0 2 2 0 0 0 0-2.828l-1.881-1.882a2.41 2.41 0 0 0-3.409 0l-1.71 1.71a2 2 0 0 1-2.828 0 2 2 0 0 1 0-2.828l2.823-2.762\"/>","apple":"<path d=\"M12 6.528V3a1 1 0 0 1 1-1\"/><path d=\"M18.237 21A15 15 0 0 0 22 11a6 6 0 0 0-10-4.472A6 6 0 0 0 2 11a15.1 15.1 0 0 0 3.763 10 3 3 0 0 0 3.648.648 5.5 5.5 0 0 1 5.178 0A3 3 0 0 0 18.237 21\"/>","dog":"<path d=\"M11.25 16.25h1.5L12 17z\"/><path d=\"M16 14v.5\"/><path d=\"M4.42 11.247A13.2 13.2 0 0 0 4 14.556C4 18.728 7.582 21 12 21s8-2.272 8-6.444a11.7 11.7 0 0 0-.493-3.309\"/><path d=\"M8 14v.5\"/><path d=\"M8.5 8.5c-.384 1.05-1.083 2.028-2.344 2.5-1.931.722-3.576-.297-3.656-1-.113-.994 1.177-6.53 4-7 1.923-.321 3.651.845 3.651 2.235A7.5 7.5 0 0 1 14 5.277c0-1.39 1.844-2.598 3.767-2.277 2.823.47 4.113 6.006 4 7-.08.703-1.725 1.722-3.656 1-1.261-.472-1.855-1.45-2.239-2.5\"/>","hourglass":"<path d=\"M5 22h14\"/><path d=\"M5 2h14\"/><path d=\"M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22\"/><path d=\"M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2\"/>","save":"<path d=\"M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z\"/><path d=\"M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7\"/><path d=\"M7 3v4a1 1 0 0 0 1 1h7\"/>","check":"<path d=\"M20 6 9 17l-5-5\"/>","circle-x":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m15 9-6 6\"/><path d=\"m9 9 6 6\"/>","cloud-off":"<path d=\"M10.94 5.274A7 7 0 0 1 15.71 10h1.79a4.5 4.5 0 0 1 4.222 6.057\"/><path d=\"M18.796 18.81A4.5 4.5 0 0 1 17.5 19H9A7 7 0 0 1 5.79 5.78\"/><path d=\"m2 2 20 20\"/>","timer":"<line x1=\"10\" x2=\"14\" y1=\"2\" y2=\"2\"/><line x1=\"12\" x2=\"15\" y1=\"14\" y2=\"11\"/><circle cx=\"12\" cy=\"14\" r=\"8\"/>","ruler":"<path d=\"M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z\"/><path d=\"m14.5 12.5 2-2\"/><path d=\"m11.5 9.5 2-2\"/><path d=\"m8.5 6.5 2-2\"/><path d=\"m17.5 15.5 2-2\"/>","circle-help":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5\"/><path d=\"M12 17h.01\"/>","globe":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20\"/><path d=\"M2 12h20\"/>","microscope":"<path d=\"M6 18h8\"/><path d=\"M3 22h18\"/><path d=\"M14 22a7 7 0 1 0 0-14h-1\"/><path d=\"M9 14h2\"/><path d=\"M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z\"/><path d=\"M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3\"/>","pen-line":"<path d=\"M13 21h8\"/><path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\"/>"};


  function icon(name, cls) {
    var inner = ICONS[name];
    if (!inner) return '';
    return '<svg class="tsm-i' + (cls ? ' ' + cls : '') + '" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + inner + '</svg>';
  }

  var FLAGS = {
    fr: '<svg class="tsm-flag" viewBox="0 0 3 2" aria-hidden="true"><rect width="1" height="2" fill="#002654"/><rect x="1" width="1" height="2" fill="#fff"/><rect x="2" width="1" height="2" fill="#CE1126"/></svg>',
    gb: '<svg class="tsm-flag" viewBox="0 0 60 30" aria-hidden="true"><clipPath id="tsm-gb-c"><path d="M30,15h30v15zv15h-30zh-30v-15zv-15h30z"/></clipPath><path d="M0,0v30h60v-30z" fill="#012169"/><path d="M0,0 60,30M60,0 0,30" stroke="#fff" stroke-width="6"/><path d="M0,0 60,30M60,0 0,30" clip-path="url(#tsm-gb-c)" stroke="#C8102E" stroke-width="4"/><path d="M30,0v30M0,15h60" stroke="#fff" stroke-width="10"/><path d="M30,0v30M0,15h60" stroke="#C8102E" stroke-width="6"/></svg>',
  };
  function flag(code) {
    return FLAGS[code] || '';
  }

  var LS = {
    lang: 'tsm-lang',
    theme: 'tsm-theme',
    queue: 'tsm-queue',
    trip: 'tsm-trip',
    scores: 'tsm-scores',
    cache: 'tsm-cache:',
  };
  var store = {
    get: function (k, d) {
      try {
        var v = localStorage.getItem(k);
        return v == null ? d : JSON.parse(v);
      } catch (e) {
        return d;
      }
    },
    set: function (k, v) {
      try {
        localStorage.setItem(k, JSON.stringify(v));
        return true;
      } catch (e) {
        return false;
      }
    },
    del: function (k) {
      try {
        localStorage.removeItem(k);
      } catch (e) {}
    },
  };


  var DEFAULTS = {
    pingUrl: 'api/ping', // URL légère pour mesurer le réseau (404 = serveur joignable)
    serviceWorker: 'sw.js', // null pour ne pas enregistrer de service worker
    prefetch: [], // URLs JSON à mettre de côté pour le hors connexion
    slowThreshold: 1500, // ms : au-delà, la connexion est « faible »
    requestTimeout: 4000, // ms : délai max d'une requête avant de basculer sur le cache
    probeInterval: 15000, // ms : fréquence de vérification du réseau
    simulatedLatency: 2000, // ms ajoutées aux requêtes quand on simule une connexion faible
    darkStrategy: 'class', // 'class' (le site gère html[data-tsm-theme=dark]) ou 'filter' (inversion auto)
    treasureSelector: '[data-traversee-treasure], main article, main section h2, main li',
    treasureCount: 5,
    defaultLang: null,
    showFab: true,
    cities: { fr: 'Coquelles', uk: 'Folkestone' },
  };
  var cfg = Object.assign({}, DEFAULTS);


  var state = {
    inited: false,
    lang: 'fr',
    theme: 'light',
    realNet: navigator.onLine === false ? 'offline' : 'online',
    simNet: null,
    lastRtt: null,
    trip: null, // { dir, duration, startedAt, fired:[] }
    preTripTheme: 'light',
    queue: store.get(LS.queue, []),
    offlineReady: 'pending', // 'pending' | 'ready' | 'storage' (sans SW)
    lastNet: null,
  };
  var tripTimer = null;
  var probeTimer = null;
  var shakeTimer = null;

  function emit(name, detail) {
    try {
      window.dispatchEvent(new CustomEvent('traversee:' + name, { detail: detail || {} }));
    } catch (e) {}
  }
  function on(name, fn) {
    var h = function (e) {
      fn(e.detail, e);
    };
    window.addEventListener('traversee:' + name, h);
    return function () {
      window.removeEventListener('traversee:' + name, h);
    };
  }

  var dict = {
    fr: {
      'tsm.fab': 'Traversée',
      'tsm.fab.aria': 'Ouvrir le mode Traversée sous la Manche',
      'tsm.close': 'Fermer',
      'tsm.back': 'Retour',
      'tsm.panel.title': 'Traversée sous la Manche',
      'tsm.panel.intro':
        'À bord de LeShuttle, le réseau coupe pendant la traversée. Ce mode garde le site utilisable sans connexion et anime votre voyage.',
      'tsm.panel.ready': 'Prêt : le contenu est enregistré sur cet appareil.',
      'tsm.panel.storage': 'Prêt : le contenu consulté est gardé sur cet appareil.',
      'tsm.panel.pending': 'Enregistrement du contenu pour le hors connexion…',
      'tsm.panel.dir': 'Sens de la traversée',
      'tsm.dir.fr-uk': 'Coquelles → Folkestone',
      'tsm.dir.uk-fr': 'Folkestone → Coquelles',
      'tsm.panel.speed': 'Durée',
      'tsm.speed.real': 'Réelle (35 min)',
      'tsm.speed.demo': 'Démo (3 min 30)',
      'tsm.speed.fast': 'Express (1 min)',
      'tsm.panel.start': 'Démarrer la traversée',
      'tsm.panel.stop': 'Terminer la traversée',
      'tsm.panel.running': 'Traversée en cours — {p} %',
      'tsm.panel.demo': 'Déclencher un événement',
      'tsm.panel.demo.hint': 'Pour tester ou pour le jury, chaque événement peut être lancé à la main.',
      'tsm.panel.prefs': 'Affichage',
      'tsm.panel.queue': 'Envois en attente',
      'tsm.panel.queue.empty': 'Aucun envoi en attente.',
      'tsm.panel.sync': 'Synchroniser maintenant',
      'tsm.panel.play': 'Activités en famille',
      'tsm.lang.fr': 'Français',
      'tsm.lang.en': 'English',
      'tsm.theme.light': 'Mode clair',
      'tsm.theme.dark': 'Mode sombre',
      'tsm.ev.btn.shake': 'Remous',
      'tsm.ev.btn.tunnel': 'Tunnel',
      'tsm.ev.btn.exit': 'Sortie du tunnel',
      'tsm.ev.btn.uk': 'Contrôle britannique',
      'tsm.ev.btn.fr': 'Retour côté français',
      'tsm.ev.btn.family': 'Pause en famille',
      'tsm.ev.btn.offline': 'Couper le réseau',
      'tsm.ev.btn.degraded': 'Réseau faible',
      'tsm.ev.btn.online': 'Rétablir le réseau',
      'tsm.ev.board.t': 'Embarquement à {city}',
      'tsm.ev.board.d': 'Bon voyage ! Le réseau va faiblir : le site reste disponible pendant toute la traversée.',
      'tsm.ev.tunnel.t': 'Entrée dans le tunnel',
      'tsm.ev.tunnel.d': 'Mode sombre activé. Plus de réseau : vous pouvez continuer la visite normalement.',
      'tsm.ev.shake.t': 'Remous sous la Manche',
      'tsm.ev.shake.d': 'Ça secoue un peu… tout va bien, rien n’est perdu.',
      'tsm.ev.family.t': 'Pause en famille',
      'tsm.ev.family.d': 'Un petit jeu sans connexion pour passer le temps ?',
      'tsm.ev.uk.t': 'Contrôle britannique',
      'tsm.ev.uk.d': 'Welcome! L’interface passe en anglais. (Bouton FR en bas pour revenir.)',
      'tsm.ev.fr.t': 'Retour côté français',
      'tsm.ev.fr.d': 'Bienvenue ! L’interface repasse en français.',
      'tsm.ev.exit.t': 'Sortie du tunnel',
      'tsm.ev.exit.d': 'Retour à la lumière. Le réseau revient doucement.',
      'tsm.ev.arrive.t': 'Arrivée à {city}',
      'tsm.ev.arrive.d': 'Traversée terminée. Vos actions en attente sont envoyées.',
      'tsm.ev.offline.t': 'Hors connexion',
      'tsm.ev.offline.d': 'Vous pouvez continuer. Vos envois partiront dès le retour du réseau.',
      'tsm.ev.degraded.t': 'Connexion faible',
      'tsm.ev.degraded.d': 'Le contenu déjà chargé reste disponible. Les envois peuvent prendre du temps.',
      'tsm.ev.online.t': 'Réseau rétabli',
      'tsm.ev.online.d': 'Tout fonctionne normalement.',
      'tsm.ev.resume.t': 'Traversée reprise',
      'tsm.ev.resume.d': 'Vous retrouvez votre voyage là où vous l’aviez laissé.',
      'tsm.ev.stop.t': 'Traversée terminée',
      'tsm.ev.stop.d': 'Le mode Traversée est désactivé.',
      'tsm.play': 'Jouer',
      'tsm.net.online': 'En ligne',
      'tsm.net.degraded': 'Connexion faible',
      'tsm.net.offline': 'Hors connexion',
      'tsm.net.online.d': 'Tout fonctionne normalement.',
      'tsm.net.degraded.d': 'Contenu disponible, envois ralentis.',
      'tsm.net.offline.d': 'Visite possible, envois mis en attente.',
      'tsm.net.sim': 'simulé',
      'tsm.phase.board': 'Embarquement',
      'tsm.phase.tunnel': 'Dans le tunnel',
      'tsm.phase.uk': 'Côté britannique',
      'tsm.phase.fr': 'Côté français',
      'tsm.phase.exit': 'Sortie du tunnel',
      'tsm.bar.remaining': 'Arrivée dans {t}',
      'tsm.bar.queue': '{n} en attente',
      'tsm.bar.progress': 'Progression de la traversée',
      'tsm.bar.panel': 'Ouvrir le panneau Traversée',
      'tsm.bar.theme': 'Changer le thème',
      'tsm.bar.games': 'Activités',
      'tsm.sync.ok': '{n} envoi(s) synchronisé(s).',
      'tsm.sync.ok.t': 'Synchronisation réussie',
      'tsm.sync.err': 'Un envoi a été refusé par le serveur : {label}',
      'tsm.queued.t': 'Enregistré sur l’appareil',
      'tsm.queued.d': '« {label} » sera envoyé au retour du réseau.',
      'tsm.act.title': 'Pause en famille',
      'tsm.act.intro': 'Des jeux qui marchent sans réseau, en français et en anglais.',
      'tsm.act.best': 'Record : {s}',
      'tsm.act.none': 'Pas encore joué',
    },
    en: {
      'tsm.fab': 'Crossing',
      'tsm.fab.aria': 'Open the Channel Crossing mode',
      'tsm.close': 'Close',
      'tsm.back': 'Back',
      'tsm.panel.title': 'Channel Crossing',
      'tsm.panel.intro':
        'On board LeShuttle, the network drops during the crossing. This mode keeps the site usable offline and brings your trip to life.',
      'tsm.panel.ready': 'Ready: content is saved on this device.',
      'tsm.panel.storage': 'Ready: viewed content is kept on this device.',
      'tsm.panel.pending': 'Saving content for offline use…',
      'tsm.panel.dir': 'Direction',
      'tsm.dir.fr-uk': 'Coquelles → Folkestone',
      'tsm.dir.uk-fr': 'Folkestone → Coquelles',
      'tsm.panel.speed': 'Duration',
      'tsm.speed.real': 'Real (35 min)',
      'tsm.speed.demo': 'Demo (3 min 30)',
      'tsm.speed.fast': 'Express (1 min)',
      'tsm.panel.start': 'Start the crossing',
      'tsm.panel.stop': 'End the crossing',
      'tsm.panel.running': 'Crossing in progress — {p}%',
      'tsm.panel.demo': 'Trigger an event',
      'tsm.panel.demo.hint': 'For testing or for the jury, every event can be fired by hand.',
      'tsm.panel.prefs': 'Display',
      'tsm.panel.queue': 'Pending uploads',
      'tsm.panel.queue.empty': 'Nothing waiting to be sent.',
      'tsm.panel.sync': 'Sync now',
      'tsm.panel.play': 'Family activities',
      'tsm.lang.fr': 'Français',
      'tsm.lang.en': 'English',
      'tsm.theme.light': 'Light mode',
      'tsm.theme.dark': 'Dark mode',
      'tsm.ev.btn.shake': 'Turbulence',
      'tsm.ev.btn.tunnel': 'Tunnel',
      'tsm.ev.btn.exit': 'Tunnel exit',
      'tsm.ev.btn.uk': 'British border control',
      'tsm.ev.btn.fr': 'Back on the French side',
      'tsm.ev.btn.family': 'Family break',
      'tsm.ev.btn.offline': 'Cut the network',
      'tsm.ev.btn.degraded': 'Weak network',
      'tsm.ev.btn.online': 'Restore network',
      'tsm.ev.board.t': 'Boarding at {city}',
      'tsm.ev.board.d': 'Have a good trip! The network will weaken: the site stays available throughout the crossing.',
      'tsm.ev.tunnel.t': 'Entering the tunnel',
      'tsm.ev.tunnel.d': 'Dark mode on. No network: you can keep browsing as usual.',
      'tsm.ev.shake.t': 'Turbulence under the Channel',
      'tsm.ev.shake.d': 'A little bumpy… everything is fine, nothing is lost.',
      'tsm.ev.family.t': 'Family break',
      'tsm.ev.family.d': 'Fancy an offline game to pass the time?',
      'tsm.ev.uk.t': 'British border control',
      'tsm.ev.uk.d': 'Welcome! The interface is now in English. (FR button below to switch back.)',
      'tsm.ev.fr.t': 'Back on the French side',
      'tsm.ev.fr.d': 'Bienvenue ! The interface is switching back to French.',
      'tsm.ev.exit.t': 'Leaving the tunnel',
      'tsm.ev.exit.d': 'Back to daylight. The network is coming back.',
      'tsm.ev.arrive.t': 'Arrived in {city}',
      'tsm.ev.arrive.d': 'Crossing complete. Your pending actions are being sent.',
      'tsm.ev.offline.t': 'Offline',
      'tsm.ev.offline.d': 'Keep going. Your uploads will be sent when the network returns.',
      'tsm.ev.degraded.t': 'Weak connection',
      'tsm.ev.degraded.d': 'Loaded content stays available. Uploads may take a while.',
      'tsm.ev.online.t': 'Back online',
      'tsm.ev.online.d': 'Everything is working normally.',
      'tsm.ev.resume.t': 'Crossing resumed',
      'tsm.ev.resume.d': 'Your trip picks up where you left it.',
      'tsm.ev.stop.t': 'Crossing ended',
      'tsm.ev.stop.d': 'Crossing mode is off.',
      'tsm.play': 'Play',
      'tsm.net.online': 'Online',
      'tsm.net.degraded': 'Weak connection',
      'tsm.net.offline': 'Offline',
      'tsm.net.online.d': 'Everything is working normally.',
      'tsm.net.degraded.d': 'Content available, uploads slowed down.',
      'tsm.net.offline.d': 'Browsing works, uploads are queued.',
      'tsm.net.sim': 'simulated',
      'tsm.phase.board': 'Boarding',
      'tsm.phase.tunnel': 'In the tunnel',
      'tsm.phase.uk': 'British side',
      'tsm.phase.fr': 'French side',
      'tsm.phase.exit': 'Leaving the tunnel',
      'tsm.bar.remaining': 'Arriving in {t}',
      'tsm.bar.queue': '{n} pending',
      'tsm.bar.progress': 'Crossing progress',
      'tsm.bar.panel': 'Open the Crossing panel',
      'tsm.bar.theme': 'Switch theme',
      'tsm.bar.games': 'Games',
      'tsm.sync.ok': '{n} upload(s) synced.',
      'tsm.sync.ok.t': 'Sync complete',
      'tsm.sync.err': 'An upload was rejected by the server: {label}',
      'tsm.queued.t': 'Saved on this device',
      'tsm.queued.d': '“{label}” will be sent when the network returns.',
      'tsm.act.title': 'Family break',
      'tsm.act.intro': 'Games that work without a network, in French and English.',
      'tsm.act.best': 'Best: {s}',
      'tsm.act.none': 'Not played yet',
    },
  };

  function addTranslations(obj) {
    Object.keys(obj || {}).forEach(function (lang) {
      dict[lang] = Object.assign(dict[lang] || {}, obj[lang]);
    });
    if (state.inited) translateDOM();
  }

  function t(key, vars) {
    var table = dict[state.lang] || {};
    var s = table[key];
    if (s == null) s = dict.fr[key];
    if (s == null) s = key;
    if (vars) {
      s = s.replace(/\{(\w+)\}/g, function (m, k) {
        return vars[k] != null ? vars[k] : m;
      });
    }
    return s;
  }

  function translateDOM(root) {
    root = root || document;
    root.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    root.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
      el.getAttribute('data-i18n-attr')
        .split(';')
        .forEach(function (pair) {
          var p = pair.split(':');
          if (p.length === 2) el.setAttribute(p[0].trim(), t(p[1].trim()));
        });
    });
  }

  function setLang(lang) {
    if (!dict[lang] || lang === state.lang) {
      if (dict[lang]) translateDOM();
      return;
    }
    state.lang = lang;
    document.documentElement.lang = lang;
    store.set(LS.lang, lang);
    translateDOM();
    renderAll();
    emit('lang', { lang: lang });
  }

  function setTheme(theme, opts) {
    opts = opts || {};
    state.theme = theme === 'dark' ? 'dark' : 'light';
    var h = document.documentElement;
    h.setAttribute('data-tsm-theme', state.theme);
    h.classList.toggle('tsm-dark', state.theme === 'dark');
    h.classList.toggle('tsm-dark-filter', state.theme === 'dark' && cfg.darkStrategy === 'filter');
    if (!opts.temporary) store.set(LS.theme, state.theme);
    renderAll();
    emit('theme', { theme: state.theme, temporary: !!opts.temporary });
  }

  function shake() {
    var h = document.documentElement;
    h.classList.remove('tsm-shaking');
    void h.offsetWidth; // relance l'animation
    h.classList.add('tsm-shaking');
    try {
      if (navigator.vibrate) navigator.vibrate([90, 50, 140, 50, 90]);
    } catch (e) {}
    clearTimeout(shakeTimer);
    shakeTimer = setTimeout(function () {
      h.classList.remove('tsm-shaking');
    }, 1700);
  }


  var NET_ORDER = ['online', 'degraded', 'offline'];

  function effectiveNet() {
    var a = NET_ORDER.indexOf(state.realNet);
    var b = NET_ORDER.indexOf(state.simNet || 'online');
    return NET_ORDER[Math.max(a, b)];
  }

  function netChanged(quiet) {
    var n = effectiveNet();
    if (n === state.lastNet) return;
    var prev = state.lastNet;
    state.lastNet = n;
    document.documentElement.setAttribute('data-tsm-net', n);
    emit('network', { status: n, previous: prev, simulated: !!state.simNet && state.simNet !== 'online' });
    if (prev !== null && !quiet) {
      toast({ icon: (n === 'online' ? 'wifi' : n === 'degraded' ? 'wifi-low' : 'wifi-off'), title: t('tsm.ev.' + n + '.t'), text: t('tsm.ev.' + n + '.d'), tone: n });
    }
    if (n !== 'offline') flushQueue();
    renderAll();
  }

  function setRealNet(v) {
    state.realNet = v;
    netChanged(false);
  }

  function setSimNet(v, quiet) {
    state.simNet = v === 'online' ? null : v;
    netChanged(quiet);
  }

  function probe() {
    if (navigator.onLine === false) return setRealNet('offline');
    if (!nativeFetch || !cfg.pingUrl) return setRealNet('online');
    var t0 = performance.now();
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () {
      if (ctrl) ctrl.abort();
    }, cfg.requestTimeout);
    var sep = cfg.pingUrl.indexOf('?') === -1 ? '?' : '&';
    nativeFetch(cfg.pingUrl + sep + '_=' + Date.now(), { cache: 'no-store', signal: ctrl && ctrl.signal })
      .then(function (r) {
        clearTimeout(timer);
        state.lastRtt = Math.round(performance.now() - t0);
        if (r.headers && r.headers.get('x-tsm-cache')) return setRealNet('offline');
        setRealNet(state.lastRtt > cfg.slowThreshold ? 'degraded' : 'online');
      })
      .catch(function (e) {
        clearTimeout(timer);

        setRealNet(e && e.name === 'AbortError' ? 'degraded' : 'offline');
      });
  }

  function sleep(ms) {
    return new Promise(function (r) {
      setTimeout(r, ms);
    });
  }

  function tfetch(input, init, timeout) {
    init = Object.assign({}, init || {});
    if (state.simNet === 'offline') {
      return Promise.reject(new TypeError('Traversee: hors connexion (simulation)'));
    }
    var delay = state.simNet === 'degraded' ? sleep(cfg.simulatedLatency) : Promise.resolve();
    return delay.then(function () {
      if (state.simNet === 'offline') throw new TypeError('Traversee: hors connexion (simulation)');
      if (!timeout || !window.AbortController) return nativeFetch(input, init);
      var ctrl = new AbortController();
      var timer = setTimeout(function () {
        ctrl.abort();
      }, timeout);
      init.signal = ctrl.signal;
      return nativeFetch(input, init).then(
        function (r) {
          clearTimeout(timer);
          return r;
        },
        function (e) {
          clearTimeout(timer);
          throw e;
        }
      );
    });
  }

 
  function getJSON(url, opts) {
    opts = opts || {};
    if (isSensitiveUrl(url)) {
      return Promise.reject(new Error('Traversee: MCP responses are never cached by the offline module.'));
    }
    var key = LS.cache + url;
    function fromCache(err) {
      var c = store.get(key, null);
      if (c) return { data: c.data, source: 'cache', savedAt: c.savedAt };
      throw err || new Error('Traversee: ' + url + ' indisponible hors connexion');
    }
    if (effectiveNet() === 'offline') return Promise.resolve().then(function () { return fromCache(); });
    return tfetch(url, { cache: 'no-store', headers: { Accept: 'application/json' } }, opts.timeout || cfg.requestTimeout)
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        var cached = r.headers && r.headers.get('x-tsm-cache');
        return r.json().then(function (data) {
          if (cached) {
            var prev = store.get(key, null);
            return { data: data, source: 'cache', savedAt: prev ? prev.savedAt : null };
          }
          var now = Date.now();
          store.set(key, { data: data, savedAt: now });
          return { data: data, source: 'network', savedAt: now };
        });
      })
      .catch(function (e) {
        return fromCache(e);
      });
  }

  function prefetchAll() {
    (cfg.prefetch || []).forEach(function (u) {
      getJSON(u).catch(function () {});
    });
  }


  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function isMcpUrl(url) {
    return /(?:^|\/)api\/mcp(?:[/?#]|$)/i.test(String(url || ''));
  }

  function isSensitiveUrl(url) {
    var value = String(url || '');
    return (
      isMcpUrl(value) ||
      /(?:mcp[_-]?api[_-]?key|confirmation[_-]?code|bearer\s+[a-z0-9._~+/-]+)/i.test(value)
    );
  }

  function hasSensitiveField(value) {
    if (typeof value === 'string') {
      try {
        return hasSensitiveField(JSON.parse(value));
      } catch (e) {
        return false;
      }
    }
    if (Array.isArray(value)) return value.some(hasSensitiveField);
    if (!value || typeof value !== 'object') return false;
    return Object.keys(value).some(function (key) {
      return /(?:api.?key|authorization|token|confirmation.?code)/i.test(key) || hasSensitiveField(value[key]);
    });
  }

  function isSafeQueueItem(item) {
    return (
      item &&
      typeof item.url === 'string' &&
      !isSensitiveUrl(item.url) &&
      !hasSensitiveField(item)
    );
  }

  function saveQueue() {
    store.set(LS.queue, state.queue);
    emit('queue', { items: state.queue.slice() });
    renderAll();
  }

  function queueAdd(item) {
    if (!isSafeQueueItem(item)) {
      throw new Error('Traversee: sensitive MCP data cannot be queued or stored offline.');
    }
    var entry = {
      id: uid(),
      url: item.url,
      method: (item.method || 'POST').toUpperCase(),
      body: item.body == null ? null : item.body,
      label: item.label || item.url,
      at: Date.now(),
    };
    state.queue.push(entry);
    saveQueue();
    return entry;
  }

  var storedQueueIsArray = Array.isArray(state.queue);
  var storedQueue = storedQueueIsArray ? state.queue : [];
  var storedQueueLength = storedQueue.length;
  state.queue = storedQueue.filter(isSafeQueueItem);
  if (!storedQueueIsArray || state.queue.length !== storedQueueLength) store.set(LS.queue, state.queue);

  function sendOne(entry) {
    return tfetch(
      entry.url,
      {
        method: entry.method,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: entry.body == null ? undefined : JSON.stringify(entry.body),
      },
      cfg.requestTimeout * 2
    );
  }

  var flushing = false;
  function flushQueue() {
    if (flushing || !state.queue.length || effectiveNet() === 'offline') return Promise.resolve(0);
    flushing = true;
    var sent = 0;
    function next() {
      if (!state.queue.length || effectiveNet() === 'offline') return Promise.resolve();
      var entry = state.queue[0];
      return sendOne(entry).then(
        function (r) {
          if (r.ok) {
            sent++;
            state.queue.shift();
            saveQueue();
            return next();
          }
          if (r.status >= 400 && r.status < 500 && r.status !== 408 && r.status !== 429) {
            
            state.queue.shift();
            saveQueue();
            toast({ icon: 'triangle-alert', title: t('tsm.sync.ok.t'), text: t('tsm.sync.err', { label: entry.label }), tone: 'degraded' });
            emit('sync-error', { item: entry, status: r.status });
            return next();
          }
          
        },
        function () {
          
        }
      );
    }
    return next().then(function () {
      flushing = false;
      if (sent) {
        toast({ icon: 'circle-check', title: t('tsm.sync.ok.t'), text: t('tsm.sync.ok', { n: sent }), tone: 'online' });
        emit('sync', { sent: sent, remaining: state.queue.length });
      }
      return sent;
    });
  }

  
  function send(item) {
    var entry = {
      url: item.url,
      method: (item.method || 'POST').toUpperCase(),
      body: item.body,
      label: item.label,
    };
    if (!isSafeQueueItem(entry)) {
      return Promise.reject(new Error('Traversee: sensitive MCP data cannot be sent or stored offline.'));
    }
    function enqueue() {
      var q = queueAdd(entry);
      toast({ icon: 'save', title: t('tsm.queued.t'), text: t('tsm.queued.d', { label: q.label }), tone: 'degraded' });
      return { status: 'queued', item: q };
    }
    if (effectiveNet() === 'offline') return Promise.resolve(enqueue());
    return sendOne(entry).then(
      function (r) {
        if (r.status >= 500) return enqueue();
        return { status: 'sent', response: r };
      },
      function () {
        return enqueue();
      }
    );
  }

  var SPEEDS = { real: 35 * 60 * 1000, demo: 210 * 1000, fast: 60 * 1000 };
  var TIMELINES = {
    'fr-uk': [
      [0, 'board'],
      [0.07, 'tunnel'],
      [0.2, 'shake'],
      [0.3, 'family'],
      [0.47, 'shake'],
      [0.6, 'uk'],
      [0.76, 'shake'],
      [0.9, 'exit'],
      [1, 'arrive'],
    ],
    'uk-fr': [
      [0, 'board'],
      [0.07, 'tunnel'],
      [0.2, 'shake'],
      [0.3, 'family'],
      [0.47, 'shake'],
      [0.6, 'fr'],
      [0.76, 'shake'],
      [0.9, 'exit'],
      [1, 'arrive'],
    ],
  };
  var PHASE_EVENTS = ['board', 'tunnel', 'uk', 'fr', 'exit'];

  function departureCity(dir) {
    return dir === 'uk-fr' ? cfg.cities.uk : cfg.cities.fr;
  }
  function arrivalCity(dir) {
    return dir === 'uk-fr' ? cfg.cities.fr : cfg.cities.uk;
  }

  var EVENTS = {
    board: {
      icon: 'ticket',
      apply: function () {
        if (state.trip) setLang(state.trip.dir === 'uk-fr' ? 'en' : 'fr');
        setSimNet('degraded', true);
      },
      vars: function () {
        return { city: departureCity(state.trip ? state.trip.dir : 'fr-uk') };
      },
    },
    tunnel: {
      icon: 'moon',
      apply: function () {
        setTheme('dark', { temporary: true });
        setSimNet('offline', true);
      },
    },
    shake: {
      icon: 'waves',
      apply: function (silent) {
        if (!silent) shake();
      },
    },
    family: {
      icon: 'dices',
      action: function () {
        return { label: t('tsm.play'), fn: openActivities };
      },
    },
    uk: {
      icon: 'id-card',
      apply: function () {
        setLang('en');
      },
    },
    fr: {
      icon: 'flag',
      apply: function () {
        setLang('fr');
      },
    },
    exit: {
      icon: 'sunrise',
      apply: function () {
        setTheme(state.preTripTheme, { temporary: true });
        setSimNet('degraded', true);
      },
    },
    arrive: {
      icon: 'map',
      apply: function (silent, ctx) {
        endTrip(true, ctx);
      },
      vars: function (ctx) {
        return { city: arrivalCity(ctx && ctx.dir) };
      },
    },
    offline: {
      icon: 'wifi-off',
      apply: function () {
        setSimNet('offline', true);
      },
    },
    degraded: {
      icon: 'wifi-low',
      apply: function () {
        setSimNet('degraded', true);
      },
    },
    online: {
      icon: 'wifi',
      apply: function () {
        setSimNet(null, true);
      },
    },
  };

  function trigger(type, opts) {
    opts = opts || {};
    var ev = EVENTS[type];
    if (!ev) return;
    var ctx = { dir: state.trip ? state.trip.dir : 'fr-uk' };
    var vars = ev.vars ? ev.vars(ctx) : null;
    if (ev.apply) ev.apply(!!opts.silent, ctx);
    if (!opts.silent) {
      var action = ev.action ? ev.action() : null;
      toast({
        icon: ev.icon,
        title: t('tsm.ev.' + type + '.t', vars),
        text: t('tsm.ev.' + type + '.d', vars),
        action: action,
        tone: type,
        duration: type === 'family' ? 12000 : 7000,
      });
    }
    emit('event', { type: type, silent: !!opts.silent });
    renderAll();
  }

  function saveTrip() {
    if (state.trip) store.set(LS.trip, state.trip);
    else store.del(LS.trip);
  }

  function tripProgress() {
    if (!state.trip) return 0;
    return Math.min(1, Math.max(0, (Date.now() - state.trip.startedAt) / state.trip.duration));
  }

  function currentPhase() {
    if (!state.trip) return null;
    var tl = TIMELINES[state.trip.dir];
    var phase = null;
    state.trip.fired
      .slice()
      .sort(function (a, b) {
        return a - b;
      })
      .forEach(function (i) {
        if (tl[i] && PHASE_EVENTS.indexOf(tl[i][1]) !== -1) phase = tl[i][1];
      });
    return phase;
  }

  function tick() {
    var tr = state.trip;
    if (!tr) return;
    var p = tripProgress();
    var tl = TIMELINES[tr.dir];
    for (var i = 0; i < tl.length; i++) {
      if (p >= tl[i][0] && tr.fired.indexOf(i) === -1) {
        tr.fired.push(i);
        saveTrip();
        trigger(tl[i][1]);
        if (!state.trip) return;
      }
    }
    renderBar();
  }

  function startTrip(dir, speed) {
    if (state.trip) endTrip(false, null, true);
    dir = TIMELINES[dir] ? dir : 'fr-uk';
    state.preTripTheme = state.theme;
    store.set(LS.trip + ':pre', state.preTripTheme);
    state.trip = {
      dir: dir,
      speed: SPEEDS[speed] ? speed : 'demo',
      duration: SPEEDS[speed] || SPEEDS.demo,
      startedAt: Date.now(),
      fired: [],
    };
    saveTrip();
    prefetchAll();
    closePanel();
    emit('trip', { status: 'start', dir: dir });
    tick();
    clearInterval(tripTimer);
    tripTimer = setInterval(tick, 1000);
  }

  function resumeTrip(saved) {
    state.trip = saved;
    state.preTripTheme = store.get(LS.trip + ':pre', 'light');
    var p = tripProgress();
    var tl = TIMELINES[saved.dir];
    if (!tl) {
      state.trip = null;
      return saveTrip();
    }

    for (var i = 0; i < tl.length; i++) {
      if (p >= tl[i][0] && tl[i][1] !== 'arrive') {
        if (saved.fired.indexOf(i) === -1) saved.fired.push(i);
        trigger(tl[i][1], { silent: true });
      }
    }
    saveTrip();
    if (p >= 1) {
      tick();
      return;
    }
    toast({ icon: 'history', title: t('tsm.ev.resume.t'), text: t('tsm.ev.resume.d'), tone: 'board' });
    emit('trip', { status: 'resume', dir: saved.dir });
    clearInterval(tripTimer);
    tripTimer = setInterval(tick, 1000);
    renderAll();
  }

  function endTrip(arrived, ctx, quiet) {
    clearInterval(tripTimer);
    tripTimer = null;
    var dir = state.trip ? state.trip.dir : ctx && ctx.dir;
    state.trip = null;
    saveTrip();
    setSimNet(null, true);
    setTheme(store.get(LS.trip + ':pre', state.preTripTheme), { temporary: true });
    if (!arrived && !quiet) {
      toast({ icon: 'circle-stop', title: t('tsm.ev.stop.t'), text: t('tsm.ev.stop.d'), tone: 'online' });
    }
    flushQueue();
    emit('trip', { status: arrived ? 'arrived' : 'stopped', dir: dir });
    renderAll();
  }

  var root, barEl, panelEl, toastsEl, fabEl, modalEl, srEl;
  var lastFocus = null;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtTime(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000));
    var m = Math.floor(s / 60);
    s = s % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function buildUI() {
    root = document.createElement('div');
    root.id = 'tsm-root';
    root.innerHTML =
      '<div class="tsm-sr" aria-live="assertive" aria-atomic="true"></div>' +
      '<div class="tsm-toasts" role="status" aria-live="polite"></div>' +
      '<button type="button" class="tsm-fab">' + icon('train-front-tunnel') + '<span class="tsm-fab-label"></span></button>' +
      '<div class="tsm-bar" role="region" hidden></div>' +
      '<div class="tsm-overlay tsm-panel-wrap" hidden><aside class="tsm-panel" role="dialog" aria-modal="true" aria-labelledby="tsm-panel-title" tabindex="-1"></aside></div>' +
      '<div class="tsm-overlay tsm-modal-wrap" hidden><div class="tsm-modal" role="dialog" aria-modal="true" aria-labelledby="tsm-modal-title" tabindex="-1"></div></div>';
    document.body.appendChild(root);
    srEl = root.querySelector('.tsm-sr');
    toastsEl = root.querySelector('.tsm-toasts');
    fabEl = root.querySelector('.tsm-fab');
    barEl = root.querySelector('.tsm-bar');
    panelEl = root.querySelector('.tsm-panel');
    modalEl = root.querySelector('.tsm-modal');

    fabEl.addEventListener('click', openPanel);


    root.addEventListener('click', function (e) {
      var el = e.target.closest('[data-tsm]');
      if (!el) {
        if (e.target.classList.contains('tsm-panel-wrap')) closePanel();
        if (e.target.classList.contains('tsm-modal-wrap')) closeModal();
        return;
      }
      var a = el.getAttribute('data-tsm');
      var v = el.getAttribute('data-v');
      if (a === 'panel') openPanel();
      else if (a === 'close-panel') closePanel();
      else if (a === 'close-modal') closeModal();
      else if (a === 'lang') setLang(v);
      else if (a === 'theme') setTheme(state.theme === 'dark' ? 'light' : 'dark', { temporary: !!state.trip });
      else if (a === 'start') {
        var dir = (panelEl.querySelector('input[name=tsm-dir]:checked') || {}).value;
        var speed = (panelEl.querySelector('select[name=tsm-speed]') || {}).value;
        startTrip(dir, speed);
      } else if (a === 'stop') endTrip(false);
      else if (a === 'event') trigger(v);
      else if (a === 'sync') {
        probe();
        flushQueue();
      } else if (a === 'games') openActivities();
      else if (a === 'activity') openActivity(v);
      else if (a === 'activities') renderActivities();
      else if (a === 'toast-close') dismissToast(el.closest('.tsm-toast'));
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (!modalEl.parentNode.hidden) closeModal();
        else if (!panelEl.parentNode.hidden) closePanel();
      } else if (e.key === 'Tab') {
        trapFocus(e);
      }
    });
  }

  function trapFocus(e) {
    var container = !modalEl.parentNode.hidden ? modalEl : !panelEl.parentNode.hidden ? panelEl : null;
    if (!container) return;
    var f = container.querySelectorAll('button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    if (!f.length) return;
    var first = f[0],
      last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function renderAll() {
    if (!root) return;
    renderFab();
    renderBar();
    if (!panelEl.parentNode.hidden) renderPanel();
    if (!modalEl.parentNode.hidden && modalEl._lang !== state.lang) {
      modalEl._lang = state.lang;
      if (currentActivity && currentActivity.instance && currentActivity.instance.render) currentActivity.instance.render();
      else if (!currentActivity) renderActivities();
      var title = modalEl.querySelector('[data-tsm-modal-head]');
      if (title && currentActivity) title.textContent = t(currentActivity.def.title);
    }
  }

  function renderFab() {
    var visible = cfg.showFab && barEl.hidden;
    fabEl.hidden = !visible;
    fabEl.querySelector('.tsm-fab-label').textContent = t('tsm.fab');
    fabEl.setAttribute('aria-label', t('tsm.fab.aria'));
  }

  function barVisible() {
    return !!state.trip || effectiveNet() !== 'online' || state.queue.length > 0;
  }

  function renderBar() {
    if (!barEl) return;
    var show = barVisible();
    barEl.hidden = !show;
    document.documentElement.classList.toggle('tsm-bar-on', show);
    fabEl.hidden = !(cfg.showFab && !show);
    if (!show) return;

    var n = effectiveNet();
    var sim = !!state.simNet && n !== 'online' && state.realNet !== n;
    var netIcon = icon((n === 'online' ? 'wifi' : n === 'degraded' ? 'wifi-low' : 'wifi-off'));
    var trip = state.trip;
    var p = tripProgress();
    var phase = currentPhase();
    var msg = trip && phase ? t('tsm.phase.' + phase) : t('tsm.net.' + n + '.d');

    var html =
      '<div class="tsm-bar-net tsm-net-' + n + '" title="' + esc(t('tsm.net.' + n + '.d')) + '">' +
      netIcon +
      '<strong>' + esc(t('tsm.net.' + n)) + '</strong>' +
      (sim ? '<em>' + esc(t('tsm.net.sim')) + '</em>' : '') +
      '</div>' +
      '<div class="tsm-bar-main">' +
      '<div class="tsm-bar-msg">' + esc(msg) + '</div>';

    if (trip) {
      var from = flag(trip.dir === 'uk-fr' ? 'gb' : 'fr');
      var to = flag(trip.dir === 'uk-fr' ? 'fr' : 'gb');
      var pct = Math.round(p * 100);
      html +=
        '<div class="tsm-track" role="progressbar" aria-label="' + esc(t('tsm.bar.progress')) + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '">' +
        '<span class="tsm-track-flag" aria-hidden="true">' + from + '</span>' +
        '<span class="tsm-track-line"><span class="tsm-track-fill" style="width:' + pct + '%"></span>' +
        '<span class="tsm-track-train" style="left:' + pct + '%">' + icon('train-front') + '</span></span>' +
        '<span class="tsm-track-flag" aria-hidden="true">' + to + '</span>' +
        '</div>' +
        '<div class="tsm-bar-time">' + esc(t('tsm.bar.remaining', { t: fmtTime(trip.duration * (1 - p)) })) + '</div>';
    }
    html += '</div><div class="tsm-bar-actions">';
    if (state.queue.length) {
      html += '<span class="tsm-chip tsm-chip-queue">' + icon('cloud-upload') + esc(t('tsm.bar.queue', { n: state.queue.length })) + '</span>';
    }
    html +=
      '<div class="tsm-seg" role="group" aria-label="Langue / Language">' +
      '<button type="button" data-tsm="lang" data-v="fr" aria-pressed="' + (state.lang === 'fr') + '" lang="fr">FR</button>' +
      '<button type="button" data-tsm="lang" data-v="en" aria-pressed="' + (state.lang === 'en') + '" lang="en">EN</button>' +
      '</div>' +
      '<button type="button" class="tsm-icon-btn" data-tsm="theme" aria-label="' + esc(t('tsm.bar.theme')) + '">' + icon(state.theme === 'dark' ? 'sun' : 'moon') + '</button>' +
      '<button type="button" class="tsm-icon-btn" data-tsm="games" aria-label="' + esc(t('tsm.bar.games')) + '">' + icon('dices') + '</button>' +
      '<button type="button" class="tsm-icon-btn" data-tsm="panel" aria-label="' + esc(t('tsm.bar.panel')) + '">' + icon('settings') + '</button>' +
      '</div>';

    if (barEl._html !== html) {
      var focused = document.activeElement && barEl.contains(document.activeElement) ? document.activeElement.getAttribute('data-tsm') + '|' + document.activeElement.getAttribute('data-v') : null;
      barEl.innerHTML = html;
      barEl._html = html;
      if (focused) {
        var parts = focused.split('|');
        var sel = '[data-tsm="' + parts[0] + '"]' + (parts[1] !== 'null' ? '[data-v="' + parts[1] + '"]' : '');
        var again = barEl.querySelector(sel);
        if (again) again.focus();
      }
    }
    barEl.setAttribute('aria-label', t('tsm.panel.title'));
  }

  function renderPanel() {
   
    var curDir = (panelEl.querySelector('input[name=tsm-dir]:checked') || {}).value || 'fr-uk';
    var curSpeed = (panelEl.querySelector('select[name=tsm-speed]') || {}).value || 'demo';
    var n = effectiveNet();
    var trip = state.trip;
    var ready =
      state.offlineReady === 'ready'
        ? '<p class="tsm-ready tsm-ok">' + icon('circle-check') + esc(t('tsm.panel.ready')) + '</p>'
        : state.offlineReady === 'storage'
        ? '<p class="tsm-ready tsm-ok">' + icon('circle-check') + esc(t('tsm.panel.storage')) + '</p>'
        : '<p class="tsm-ready">' + icon('hourglass') + esc(t('tsm.panel.pending')) + '</p>';

    var html =
      '<header class="tsm-panel-head">' +
      '<h2 id="tsm-panel-title">' + icon('train-front-tunnel') + esc(t('tsm.panel.title')) + '</h2>' +
      '<button type="button" class="tsm-icon-btn" data-tsm="close-panel" aria-label="' + esc(t('tsm.close')) + '">' + icon('x') + '</button>' +
      '</header>' +
      '<div class="tsm-panel-body">' +
      '<p class="tsm-intro">' + esc(t('tsm.panel.intro')) + '</p>' +
      ready +
      '<div class="tsm-status tsm-net-' + n + '"><strong>' + icon((n === 'online' ? 'wifi' : n === 'degraded' ? 'wifi-low' : 'wifi-off')) + esc(t('tsm.net.' + n)) + '</strong> — ' + esc(t('tsm.net.' + n + '.d')) + '</div>';

    if (!trip) {
      html +=
        '<fieldset class="tsm-field"><legend>' + esc(t('tsm.panel.dir')) + '</legend>' +
        '<label class="tsm-radio"><input type="radio" name="tsm-dir" value="fr-uk"' + (curDir === 'fr-uk' ? ' checked' : '') + '> ' + esc(t('tsm.dir.fr-uk')) + '</label>' +
        '<label class="tsm-radio"><input type="radio" name="tsm-dir" value="uk-fr"' + (curDir === 'uk-fr' ? ' checked' : '') + '> ' + esc(t('tsm.dir.uk-fr')) + '</label>' +
        '</fieldset>' +
        '<label class="tsm-field"><span>' + esc(t('tsm.panel.speed')) + '</span>' +
        '<select name="tsm-speed">' +
        ['demo', 'fast', 'real']
          .map(function (s) {
            return '<option value="' + s + '"' + (curSpeed === s ? ' selected' : '') + '>' + esc(t('tsm.speed.' + s)) + '</option>';
          })
          .join('') +
        '</select></label>' +
        '<button type="button" class="tsm-btn tsm-btn-primary tsm-btn-block" data-tsm="start">' + icon('play') + esc(t('tsm.panel.start')) + '</button>';
    } else {
      html +=
        '<p class="tsm-running">' + esc(t('tsm.panel.running', { p: Math.round(tripProgress() * 100) })) + ' · ' + esc(t('tsm.dir.' + trip.dir)) + '</p>' +
        '<button type="button" class="tsm-btn tsm-btn-block" data-tsm="stop">' + icon('circle-stop') + esc(t('tsm.panel.stop')) + '</button>';
    }

    html +=
      '<button type="button" class="tsm-btn tsm-btn-accent tsm-btn-block" data-tsm="games">' + icon('dices') + esc(t('tsm.panel.play')) + '</button>' +
      '<h3>' + esc(t('tsm.panel.prefs')) + '</h3>' +
      '<div class="tsm-row">' +
      '<div class="tsm-seg" role="group" aria-label="Langue / Language">' +
      '<button type="button" data-tsm="lang" data-v="fr" aria-pressed="' + (state.lang === 'fr') + '" lang="fr">' + flag('fr') + esc(dict.fr['tsm.lang.fr']) + '</button>' +
      '<button type="button" data-tsm="lang" data-v="en" aria-pressed="' + (state.lang === 'en') + '" lang="en">' + flag('gb') + esc(dict.en['tsm.lang.en']) + '</button>' +
      '</div>' +
      '<button type="button" class="tsm-btn" data-tsm="theme">' + icon(state.theme === 'dark' ? 'sun' : 'moon') + esc(state.theme === 'dark' ? t('tsm.theme.light') : t('tsm.theme.dark')) + '</button>' +
      '</div>' +
      '<h3>' + esc(t('tsm.panel.demo')) + '</h3>' +
      '<p class="tsm-hint">' + esc(t('tsm.panel.demo.hint')) + '</p>' +
      '<div class="tsm-grid">' +
      ['shake', 'tunnel', 'exit', 'uk', 'fr', 'family', 'degraded', 'offline', 'online']
        .map(function (k) {
          return '<button type="button" class="tsm-btn tsm-btn-sm" data-tsm="event" data-v="' + k + '">' + icon(EVENTS[k].icon) + esc(t('tsm.ev.btn.' + k)) + '</button>';
        })
        .join('') +
      '</div>' +
      '<h3>' + esc(t('tsm.panel.queue')) + '</h3>';

    if (state.queue.length) {
      html +=
        '<ul class="tsm-queue">' +
        state.queue
          .map(function (q) {
            return '<li>' + icon('cloud-upload') + esc(q.label) + ' <small>' + new Date(q.at).toLocaleTimeString(state.lang === 'en' ? 'en-GB' : 'fr-FR', { hour: '2-digit', minute: '2-digit' }) + '</small></li>';
          })
          .join('') +
        '</ul>' +
        '<button type="button" class="tsm-btn tsm-btn-sm" data-tsm="sync"' + (n === 'offline' ? ' disabled' : '') + '>' + icon('refresh-cw') + esc(t('tsm.panel.sync')) + '</button>';
    } else {
      html += '<p class="tsm-hint">' + esc(t('tsm.panel.queue.empty')) + '</p>';
    }
    html += '</div>';
    if (panelEl._html === html) return;
    var focusKey = document.activeElement && panelEl.contains(document.activeElement)
      ? [document.activeElement.getAttribute('data-tsm'), document.activeElement.getAttribute('data-v'), document.activeElement.name]
      : null;
    panelEl.innerHTML = html;
    panelEl._html = html;
    if (focusKey) {
      var again =
        (focusKey[0] && panelEl.querySelector('[data-tsm="' + focusKey[0] + '"]' + (focusKey[1] ? '[data-v="' + focusKey[1] + '"]' : ''))) ||
        (focusKey[2] && panelEl.querySelector('[name="' + focusKey[2] + '"]'));
      if (again) again.focus();
    }
  }

  function openPanel() {
    lastFocus = document.activeElement;
    closeModal(true);
    renderPanel();
    panelEl.parentNode.hidden = false;
    panelEl.focus();
  }
  function closePanel() {
    if (!panelEl || panelEl.parentNode.hidden) return;
    panelEl.parentNode.hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function toast(o) {
    if (!toastsEl) return;
    var el = document.createElement('div');
    el.className = 'tsm-toast tsm-tone-' + (o.tone || 'info');
    el.innerHTML =
      '<span class="tsm-toast-icon">' + (icon(o.icon) || icon('info')) + '</span>' +
      '<div class="tsm-toast-body"><strong>' + esc(o.title) + '</strong>' + (o.text ? '<p>' + esc(o.text) + '</p>' : '') + '</div>' +
      (o.action ? '<button type="button" class="tsm-btn tsm-btn-primary tsm-btn-sm tsm-toast-action">' + esc(o.action.label) + '</button>' : '') +
      '<button type="button" class="tsm-toast-x" data-tsm="toast-close" aria-label="' + esc(t('tsm.close')) + '">' + icon('x') + '</button>';
    if (o.action) {
      el.querySelector('.tsm-toast-action').addEventListener('click', function () {
        dismissToast(el);
        o.action.fn();
      });
    }
    toastsEl.appendChild(el);
    while (toastsEl.children.length > 3) toastsEl.removeChild(toastsEl.firstChild);
    if (srEl) srEl.textContent = o.title + '. ' + (o.text || '');
    setTimeout(function () {
      dismissToast(el);
    }, o.duration || 6500);
    return el;
  }
  function dismissToast(el) {
    if (!el || !el.parentNode || el.classList.contains('tsm-out')) return;
    el.classList.add('tsm-out');
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 300);
  }


  var activities = [];
  var currentActivity = null;

  function registerActivity(def) {
    activities.push(def);
    if (def.translations) addTranslations(def.translations);
  }

  function getScores() {
    return store.get(LS.scores, {});
  }

  var activityApi = {
    t: t,
    lang: function () {
      return state.lang;
    },
    toast: toast,
    close: function () {
      closeModal();
    },
    back: function () {
      renderActivities();
    },
    root: function () {
      return root;
    },
    config: function () {
      return cfg;
    },
    saveScore: function (id, score, max) {
      var s = getScores();
      var prev = s[id];
      var ratio = max ? score / max : score;
      if (!prev || ratio > (prev.max ? prev.score / prev.max : prev.score)) {
        s[id] = { score: score, max: max, at: Date.now() };
        store.set(LS.scores, s);
        return true;
      }
      return false;
    },
    getScore: function (id) {
      return getScores()[id] || null;
    },
    shuffle: function (arr) {
      var a = arr.slice();
      for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var x = a[i];
        a[i] = a[j];
        a[j] = x;
      }
      return a;
    },
    esc: esc,
    icon: icon,
    flag: flag,
  };

  function showModal() {
    modalEl._lang = state.lang;
    if (modalEl.parentNode.hidden) {
      lastFocus = document.activeElement;
      modalEl.parentNode.hidden = false;
    }
    closePanelSilently();
    modalEl.focus();
  }
  function closePanelSilently() {
    if (panelEl && !panelEl.parentNode.hidden) panelEl.parentNode.hidden = true;
  }

  function destroyCurrent() {
    if (currentActivity && currentActivity.instance && currentActivity.instance.destroy) {
      try {
        currentActivity.instance.destroy();
      } catch (e) {}
    }
    currentActivity = null;
  }

  function renderActivities() {
    destroyCurrent();
    var scores = getScores();
    modalEl.innerHTML =
      '<header class="tsm-modal-head">' +
      '<h2 id="tsm-modal-title">' + icon('dices') + esc(t('tsm.act.title')) + '</h2>' +
      '<button type="button" class="tsm-icon-btn" data-tsm="close-modal" aria-label="' + esc(t('tsm.close')) + '">' + icon('x') + '</button>' +
      '</header>' +
      '<div class="tsm-modal-body">' +
      '<p class="tsm-intro">' + esc(t('tsm.act.intro')) + '</p>' +
      '<div class="tsm-act-list">' +
      activities
        .map(function (a) {
          var s = scores[a.id];
          var best = s ? t('tsm.act.best', { s: s.max ? s.score + '/' + s.max : s.score }) : t('tsm.act.none');
          return (
            '<button type="button" class="tsm-act-card" data-tsm="activity" data-v="' + esc(a.id) + '">' +
            '<span class="tsm-act-icon">' + icon(a.icon) + '</span>' +
            '<span class="tsm-act-text"><strong>' + esc(t(a.title)) + '</strong><span>' + esc(t(a.desc)) + '</span><small>' + esc(best) + '</small></span>' +
            '</button>'
          );
        })
        .join('') +
      '</div></div>';
    showModal();
  }

  function openActivities() {
    renderActivities();
  }

  function openActivity(id) {
    var def = activities.filter(function (a) {
      return a.id === id;
    })[0];
    if (!def) return;
    destroyCurrent();
    modalEl.innerHTML =
      '<header class="tsm-modal-head">' +
      '<button type="button" class="tsm-icon-btn" data-tsm="activities" aria-label="' + esc(t('tsm.back')) + '">' + icon('arrow-left') + '</button>' +
      '<h2 id="tsm-modal-title">' + icon(def.icon) + '<span data-tsm-modal-head>' + esc(t(def.title)) + '</span></h2>' +
      '<button type="button" class="tsm-icon-btn" data-tsm="close-modal" aria-label="' + esc(t('tsm.close')) + '">' + icon('x') + '</button>' +
      '</header>' +
      '<div class="tsm-modal-body tsm-act-body"></div>';
    showModal();
    currentActivity = { def: def, instance: null };
    currentActivity.instance = def.mount(modalEl.querySelector('.tsm-act-body'), activityApi) || {};
    renderAll();
  }

  function closeModal(keepFocus) {
    if (!modalEl || modalEl.parentNode.hidden) return;
    var inst = currentActivity && currentActivity.instance;

    if (inst && inst.keepAlive) {
      currentActivity = null;
    } else destroyCurrent();
    modalEl.parentNode.hidden = true;
    modalEl.innerHTML = '';
    if (!keepFocus && lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function registerSW() {
    if (!cfg.serviceWorker || !('serviceWorker' in navigator) || !window.isSecureContext) {
      state.offlineReady = 'storage';
      return;
    }
    navigator.serviceWorker
      .register(cfg.serviceWorker)
      .then(function () {
        return navigator.serviceWorker.ready;
      })
      .then(function () {
        state.offlineReady = 'ready';
        emit('offline-ready', {});
        renderAll();
      })
      .catch(function (e) {
        console.warn('[Traversee] service worker non enregistré :', e);
        state.offlineReady = 'storage';
        renderAll();
      });
  }

  function init(options) {
    if (state.inited) return api;
    cfg = Object.assign({}, DEFAULTS, options || {});
    if (options && options.cities) cfg.cities = Object.assign({}, DEFAULTS.cities, options.cities);

    var start = function () {
      state.inited = true;

      var htmlLang = (document.documentElement.lang || '').slice(0, 2);
      var navLang = (navigator.language || 'fr').slice(0, 2);
      var lang = store.get(LS.lang, null) || cfg.defaultLang || (dict[htmlLang] ? htmlLang : null) || (navLang === 'en' ? 'en' : 'fr');
      state.lang = dict[lang] ? lang : 'fr';
      document.documentElement.lang = state.lang;

      buildUI();

      var savedTheme = store.get(LS.theme, null);
      if (!savedTheme && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) savedTheme = 'dark';
      setTheme(savedTheme || 'light', { temporary: true });

      state.lastNet = effectiveNet();
      document.documentElement.setAttribute('data-tsm-net', state.lastNet);

      translateDOM();
      renderAll();

      window.addEventListener('online', function () {
        probe();
      });
      window.addEventListener('offline', function () {
        setRealNet('offline');
      });
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden) {
          probe();
          tick();
        }
      });
      probe();
      probeTimer = setInterval(probe, cfg.probeInterval);

      registerSW();
      prefetchAll();

      var saved = store.get(LS.trip, null);
      if (saved && saved.startedAt && saved.dir) resumeTrip(saved);

      if (state.queue.length) flushQueue();
      emit('ready', { lang: state.lang, theme: state.theme, network: effectiveNet() });
    };

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
    return api;
  }

  var api = {
    version: '1.0.0',
    init: init,
    on: on,
    t: t,
    addTranslations: addTranslations,
    translate: translateDOM,
    setLang: setLang,
    getLang: function () {
      return state.lang;
    },
    setTheme: function (th, opts) {
      setTheme(th, opts);
    },
    getTheme: function () {
      return state.theme;
    },
    shake: shake,
    trigger: trigger,
    network: effectiveNet,
    isOffline: function () {
      return effectiveNet() === 'offline';
    },
    fetch: tfetch,
    getJSON: getJSON,
    send: send,
    queue: {
      add: queueAdd,
      list: function () {
        return state.queue.slice();
      },
      flush: flushQueue,
      clear: function () {
        state.queue = [];
        saveQueue();
      },
    },
    trip: {
      start: startTrip,
      stop: function () {
        endTrip(false);
      },
      isActive: function () {
        return !!state.trip;
      },
      progress: tripProgress,
      phase: currentPhase,
    },
    openPanel: openPanel,
    openActivities: openActivities,
    openActivity: openActivity,
    registerActivity: registerActivity,
    toast: toast,
    icon: icon,
    flag: flag,
  };

  window.Traversee = api;
})(window, document);
