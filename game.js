"use strict";
const $=i=>document.getElementById(i),W=360,H=580,R=12,cv=$('cv'),cx=cv.getContext('2d');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const fmt=n=>{n=Math.round(n);const f=(v,s)=>v.toLocaleString('ru',{maximumFractionDigits:v<100?1:0})+' '+s;if(n>=1e36)return n.toExponential(1).replace('.',',').replace('e+','·10^');for(const[v,s]of[[1e33,'децлн'],[1e30,'нонлн'],[1e27,'октлн'],[1e24,'септлн'],[1e21,'секстлн'],[1e18,'квнтлн']])if(n>=v)return f(n/v,s);return n>=1e15?f(n/1e15,'квдрлн'):n>=1e12?f(n/1e12,'трлн'):n>=1e9?f(n/1e9,'млрд'):n>=1e6?f(n/1e6,'млн'):n.toLocaleString('ru')};
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}if(window.onStore)window.onStore(k)}};

/* ---------- краски и готовые рисунки ---------- */
const INK='#1b1512',PAP='#f1e3c2',OCH='#efa32c',RED='#c2281d';
const SCENE="<svg viewBox=\"0 0 390 480\" preserveAspectRatio=\"xMidYMax slice\" aria-hidden=\"true\"><path d=\"M195 320 L 891.5 389.9 L 872 498Z\" fill=\"#981c13\"/><path d=\"M195 320 L 825.6 623.9 L 770.3 718.8Z\" fill=\"#981c13\"/><path d=\"M195 320 L 683.6 821.2 L 599.2 891.5Z\" fill=\"#981c13\"/><path d=\"M195 320 L 482.7 958.1 L 379.4 995.3Z\" fill=\"#981c13\"/><path d=\"M195 320 L 247.1 1018.1 L 137.3 1017.6Z\" fill=\"#981c13\"/><path d=\"M195 320 L 5.2 993.8 L -97.8 955.8Z\" fill=\"#981c13\"/><path d=\"M195 320 L -213.8 888.2 L -297.6 817.3Z\" fill=\"#981c13\"/><path d=\"M195 320 L -383.5 714.2 L -438 618.8Z\" fill=\"#981c13\"/><path d=\"M195 320 L -483.4 492.5 L -502 384.3Z\" fill=\"#981c13\"/><path d=\"M195 320 L -501.5 250.1 L -482 142Z\" fill=\"#981c13\"/><path d=\"M195 320 L -435.6 16.1 L -380.3 -78.8Z\" fill=\"#981c13\"/><path d=\"M195 320 L -293.6 -181.2 L -209.2 -251.5Z\" fill=\"#981c13\"/><path d=\"M195 320 L -92.7 -318.1 L 10.6 -355.3Z\" fill=\"#981c13\"/><path d=\"M195 320 L 142.9 -378.1 L 252.7 -377.6Z\" fill=\"#981c13\"/><path d=\"M195 320 L 384.8 -353.8 L 487.8 -315.8Z\" fill=\"#981c13\"/><path d=\"M195 320 L 603.8 -248.2 L 687.6 -177.3Z\" fill=\"#981c13\"/><path d=\"M195 320 L 773.5 -74.2 L 828 21.2Z\" fill=\"#981c13\"/><path d=\"M195 320 L 873.4 147.5 L 892 255.7Z\" fill=\"#981c13\"/><path d=\"M68 374.3l11.5 -3.8\" stroke=\"#f1e3c2\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M64.2 362.8l23 -7.5\" stroke=\"#f1e3c2\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M60.5 351.3l11.5 -3.8\" stroke=\"#f1e3c2\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M59.3 377.2Q58.2 382.3 54.9 386.8Q51.6 391.4 46.6 393.8Q41.5 396.2 36.1 395.9Q30.6 395.7 25.9 393.4Q21.1 391.2 17.9 386.8Q14.6 382.3 13.3 377.2Q12 372 13.1 366.8Q14.2 361.7 17.7 357.5Q21.2 353.3 26 350.9Q30.7 348.4 36 348Q41.3 347.7 46.3 350.5Q51.3 353.3 54.5 357.4Q57.7 361.5 59 366.8Q60.4 372 59.3 377.2Z\" fill=\"#1b1512\"/><path d=\"M57 376.9Q56.1 381.8 52.9 385.5Q49.7 389.2 45.2 391.1Q40.8 393.1 36 393.1Q31.1 393.2 26.6 391.1Q22.1 388.9 19.3 385.3Q16.6 381.7 15.3 376.9Q14 372 15.1 367.3Q16.1 362.7 19.2 358.5Q22.3 354.4 26.6 352.4Q31 350.4 35.9 350.5Q40.8 350.7 45.2 352.6Q49.5 354.6 52.7 358.5Q55.9 362.3 56.9 367.2Q57.9 372 57 376.9Z\" fill=\"#f1e3c2\"/><path d=\"M40.4 390a19.8 19.8 0 0 0 14.5 -19.8\" fill=\"none\" stroke=\"#1b1512\" stroke-width=\"4\" stroke-linecap=\"round\"/><text x=\"36\" y=\"380.4\" text-anchor=\"middle\" font-family=\"Oswald\" font-weight=\"700\" font-size=\"23.1\" fill=\"#1b1512\">5</text><path d=\"M326.1 333.5l-12.4 -2.5\" stroke=\"#f1e3c2\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M323.6 345.9l-24.8 -5\" stroke=\"#f1e3c2\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M321.1 358.3l-12.4 -2.5\" stroke=\"#f1e3c2\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M378.2 357.7Q377.3 363.3 373.7 367.8Q370.1 372.2 364.9 374.6Q359.8 377.1 354.1 376.9Q348.4 376.8 343.4 374.1Q338.3 371.3 335 367.1Q331.7 362.9 330.3 357.4Q328.9 352 329.7 346.5Q330.5 341 334.2 336.3Q337.8 331.6 343 329.5Q348.2 327.4 353.9 327.5Q359.6 327.6 364.6 330Q369.6 332.5 373.3 336.6Q377 340.7 378.1 346.4Q379.2 352 378.2 357.7Z\" fill=\"#1b1512\"/><path d=\"M375.9 357Q374.7 362 371.3 366Q368 369.9 363.6 372.2Q359.1 374.4 354 374.3Q348.9 374.2 344.4 372.1Q339.9 370 336.8 366Q333.6 362 332.2 357Q330.8 352 332.2 347Q333.5 342 336.6 338.2Q339.7 334.4 344.3 332.2Q349 330 354.1 329.8Q359.1 329.5 363.6 331.8Q368 334 371.5 338Q374.9 342.1 376 347Q377.1 352 375.9 357Z\" fill=\"none\" stroke=\"#f1e3c2\" stroke-width=\"3\"/><circle cx=\"354\" cy=\"352\" r=\"13.3\" fill=\"#f1e3c2\"/><text x=\"354\" y=\"360.7\" text-anchor=\"middle\" font-family=\"Oswald\" font-weight=\"700\" font-size=\"24.2\" fill=\"#1b1512\">2</text><path d=\"M369.8 441.8Q368.4 447.7 364.9 452.7Q361.5 457.6 355.8 460.5Q350.1 463.3 344 463.3Q337.9 463.2 332.3 460.2Q326.6 457.2 323.1 452.5Q319.5 447.8 318.2 441.9Q316.8 436 318.1 430.1Q319.5 424.1 323.3 419.1Q327.1 414.1 332.5 411.7Q337.9 409.2 344 409Q350.1 408.7 355.6 411.4Q361.1 414.1 364.9 419.1Q368.8 424.1 370 430Q371.3 436 369.8 441.8Z\" fill=\"#1b1512\"/><path d=\"M327.8 433.5a17.5 17.5 0 0 1 12.5 -13.8\" fill=\"none\" stroke=\"#f1e3c2\" stroke-width=\"4.5\" stroke-linecap=\"round\"/><path d=\"M359 417.2q10 -17.5 25 -11.2\" fill=\"none\" stroke=\"#1b1512\" stroke-width=\"6.5\"/><path d=\"M409 403.5 L 394.7 406.4 L 402.8 418.5 L 390.6 410.4 L 387.7 424.7 L 384.9 410.4 L 372.7 418.5 L 380.8 406.4 L 366.5 403.5 L 380.8 400.6 L 372.7 388.5 L 384.9 396.6 L 387.8 382.3 L 390.6 396.6 L 402.8 388.5 L 394.7 400.6Z\" fill=\"#efa32c\"/></svg>",
RAYS="<svg class=\"rays\" viewBox=\"0 0 400 260\" preserveAspectRatio=\"xMidYMid slice\" aria-hidden=\"true\"><path d=\"M200 120 L 617.9 161.9 L 606.2 226.8Z\" fill=\"#981c13\"/><path d=\"M200 120 L 578.4 302.3 L 545.2 359.3Z\" fill=\"#981c13\"/><path d=\"M200 120 L 493.2 420.7 L 442.5 462.9Z\" fill=\"#981c13\"/><path d=\"M200 120 L 372.6 502.9 L 310.6 525.2Z\" fill=\"#981c13\"/><path d=\"M200 120 L 231.3 538.8 L 165.4 538.6Z\" fill=\"#981c13\"/><path d=\"M200 120 L 86.1 524.3 L 24.3 501.5Z\" fill=\"#981c13\"/><path d=\"M200 120 L -45.3 460.9 L -95.6 418.4Z\" fill=\"#981c13\"/><path d=\"M200 120 L -147.1 356.5 L -179.8 299.3Z\" fill=\"#981c13\"/><path d=\"M200 120 L -207 223.5 L -218.2 158.6Z\" fill=\"#981c13\"/><path d=\"M200 120 L -217.9 78.1 L -206.2 13.2Z\" fill=\"#981c13\"/><path d=\"M200 120 L -178.4 -62.3 L -145.2 -119.3Z\" fill=\"#981c13\"/><path d=\"M200 120 L -93.2 -180.7 L -42.5 -222.9Z\" fill=\"#981c13\"/><path d=\"M200 120 L 27.4 -262.9 L 89.4 -285.2Z\" fill=\"#981c13\"/><path d=\"M200 120 L 168.7 -298.8 L 234.6 -298.6Z\" fill=\"#981c13\"/><path d=\"M200 120 L 313.9 -284.3 L 375.7 -261.5Z\" fill=\"#981c13\"/><path d=\"M200 120 L 445.3 -220.9 L 495.6 -178.4Z\" fill=\"#981c13\"/><path d=\"M200 120 L 547.1 -116.5 L 579.8 -59.3Z\" fill=\"#981c13\"/><path d=\"M200 120 L 607 16.5 L 618.2 81.4Z\" fill=\"#981c13\"/></svg>",
OB8="<svg viewBox=\"2 2 96 96\" aria-hidden=\"true\"><path d=\"M94.1 60Q91.7 69.9 85.1 78.3Q78.5 86.6 69.4 90.9Q60.2 95.2 49.9 95.3Q39.6 95.3 30.4 90.8Q21.2 86.3 14.7 78.3Q8.1 70.3 6.1 60.2Q4.2 50 6.3 40Q8.5 30 14.7 21.9Q20.8 13.7 30.2 9.1Q39.7 4.4 50.1 4.6Q60.5 4.8 69.7 9.3Q79 13.7 85.4 21.7Q91.8 29.8 94.1 39.9Q96.4 50 94.1 60Z\" fill=\"#1b1512\"/><path d=\"M91.6 59.6Q89.4 69.2 83.4 76.8Q77.4 84.5 68.6 88.5Q59.8 92.5 50 92.8Q40.2 93 31.4 88.5Q22.5 84 16.7 76.5Q10.8 69 8.7 59.5Q6.5 50 8.7 40.5Q10.8 30.9 16.7 23.2Q22.5 15.5 31.4 11.3Q40.3 7.1 50 7.4Q59.8 7.6 68.6 11.5Q77.5 15.5 83.4 23.2Q89.3 30.8 91.5 40.4Q93.8 50 91.6 59.6Z\" fill=\"none\" stroke=\"#f1e3c2\" stroke-width=\"5\"/><circle cx=\"50\" cy=\"50\" r=\"25.5\" fill=\"#f1e3c2\"/><text x=\"50\" y=\"66.7\" text-anchor=\"middle\" font-family=\"Oswald\" font-weight=\"700\" font-size=\"46.2\" fill=\"#1b1512\">8</text></svg>",
OB3="<svg viewBox=\"2 2 96 96\" aria-hidden=\"true\"><path d=\"M94.3 60.2Q92.4 70.3 85.5 78.3Q78.6 86.2 69.5 90.6Q60.3 95 50 95Q39.8 95 30.3 90.4Q20.9 85.8 14.5 77.9Q8.1 70.1 6.2 60Q4.3 50 6.2 39.9Q8 29.9 14.7 21.5Q21.5 13.2 30.5 8.7Q39.6 4.1 49.9 4.6Q60.2 5.1 69.4 9.3Q78.5 13.4 85 21.8Q91.5 30.1 93.9 40Q96.3 50 94.3 60.2Z\" fill=\"#1b1512\"/><path d=\"M91.9 59.5Q89.9 69 83.6 76.9Q77.2 84.7 68.5 88.9Q59.8 93.1 50.1 92.8Q40.3 92.5 31.4 88.4Q22.4 84.3 16.6 76.8Q10.7 69.3 8.3 59.6Q5.9 50 8.3 40.4Q10.7 30.8 16.8 23Q22.8 15.3 31.5 11.3Q40.2 7.3 50 7Q59.8 6.7 68.5 11.3Q77.3 15.9 83.5 23.5Q89.7 31 91.8 40.5Q93.9 50 91.9 59.5Z\" fill=\"#f1e3c2\"/><path d=\"M58.8 86.1a39.6 39.6 0 0 0 29 -39.6\" fill=\"none\" stroke=\"#1b1512\" stroke-width=\"6\" stroke-linecap=\"round\"/><text x=\"50\" y=\"66.7\" text-anchor=\"middle\" font-family=\"Oswald\" font-weight=\"700\" font-size=\"46.2\" fill=\"#1b1512\">3</text></svg>",
RAT="<svg class=\"port\" viewBox=\"0 -2 100 114\" role=\"img\" aria-label=\"Дон Крысон\"><path d=\"M2 114Q3 84 24 76L50 72L76 76Q97 84 98 114Z\" fill=\"#1b1512\"/><path d=\"M22 79Q34 70 50 73Q66 70 78 79L72 97Q62 88 50 90Q38 88 28 97Z\" fill=\"#f1e3c2\" stroke=\"#1b1512\" stroke-width=\"1.8\"/><path d=\"M27.0 83.25L28.0 90.55M30.6 82.75L31.4 89.85M34.2 82.25L34.8 89.15M37.8 81.75L38.2 88.45M41.4 81.25L41.6 87.75M45.0 80.75L45.0 87.05M48.6 80.25L48.4 86.35M52.2 80.25L51.8 86.35M55.8 80.75L55.2 87.05M59.4 81.25L58.599999999999994 87.75M63.0 81.75L62.0 88.45M66.6 82.25L65.4 89.15M70.2 82.75L68.8 89.85M73.80000000000001 83.25L72.19999999999999 90.55\" fill=\"none\" stroke=\"#1b1512\" stroke-width=\"1.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M31.0 91.0L31.6 95.5M34.6 90.2L35.1 94.7M38.2 89.4L38.6 93.9M41.8 88.6L42.1 93.1M45.4 87.8L45.6 92.3M49.0 87.0L49.1 91.5M52.6 87.8L52.6 92.3M56.2 88.6L56.1 93.1M59.8 89.4L59.6 93.9M63.4 90.2L63.1 94.7M67.0 91.0L66.6 95.5\" fill=\"none\" stroke=\"#1b1512\" stroke-width=\"1.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M8.0 112L13.0 92.0M10.2 112L14.7 91.2M12.4 112L16.4 90.4M14.600000000000001 112L18.1 89.6M16.8 112L19.8 88.8\" fill=\"none\" stroke=\"#f1e3c2\" stroke-width=\"0.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M92.0 112L87.0 92.0M89.8 112L85.3 91.2M87.6 112L83.6 90.4M85.4 112L81.9 89.6M83.2 112L80.2 88.8\" fill=\"none\" stroke=\"#f1e3c2\" stroke-width=\"0.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M41 91L50 98L59 91L59 105L50 98L41 105Z\" fill=\"#c2281d\" stroke=\"#f1e3c2\" stroke-width=\"1.2\"/><circle cx=\"50\" cy=\"107\" r=\"6\" fill=\"#f1e3c2\" stroke=\"#1b1512\" stroke-width=\"1.6\"/><text x=\"50\" y=\"110.4\" text-anchor=\"middle\" font-family=\"Oswald,sans-serif\" font-weight=\"700\" font-size=\"9\" fill=\"#1b1512\">8</text><ellipse cx=\"79\" cy=\"37\" rx=\"14.5\" ry=\"15.5\" fill=\"#1b1512\"/><ellipse cx=\"79.6\" cy=\"37.5\" rx=\"10.8\" ry=\"11.8\" fill=\"#f1e3c2\"/><path d=\"M73.0 46.0L76.0 30.0M75.6 45.4L78.4 31.2M78.2 44.8L80.8 32.4M80.8 44.2L83.2 33.6M83.4 43.6L85.6 34.8\" fill=\"none\" stroke=\"#1b1512\" stroke-width=\"1\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M88 30Q85 33 86.5 37\" fill=\"none\" stroke=\"#c2281d\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><ellipse cx=\"21\" cy=\"37\" rx=\"14.5\" ry=\"15.5\" fill=\"#1b1512\"/><ellipse cx=\"20.4\" cy=\"37.5\" rx=\"10.8\" ry=\"11.8\" fill=\"#f1e3c2\"/><path d=\"M27.0 46.0L24.0 30.0M24.4 45.4L21.6 31.2M21.8 44.8L19.2 32.4M19.2 44.2L16.799999999999997 33.6M16.6 43.6L14.399999999999999 34.8\" fill=\"none\" stroke=\"#1b1512\" stroke-width=\"1\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M12 30Q15 33 13.5 37\" fill=\"none\" stroke=\"#c2281d\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M50 24C68 24 79 36 78 50C80 60 72 66 66 72C62 80 56 85 50 85S38 80 34 72C28 66 20 60 22 50C21 36 32 24 50 24Z\" fill=\"#f1e3c2\" stroke=\"#1b1512\" stroke-width=\"2.6\"/><path d=\"M77.5 44.0L70.0 42.5M77.25 47.6L69.7 46.3M77.0 51.2L69.4 50.1M76.75 54.8L69.1 53.9M76.5 58.4L68.8 57.7M76.25 62.0L68.5 61.5\" fill=\"none\" stroke=\"#1b1512\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M72.0 66L66.0 63.0M70.4 68L64.6 65.1M68.8 70L63.2 67.2M67.2 72L61.8 69.3M65.6 74L60.4 71.4\" fill=\"none\" stroke=\"#1b1512\" stroke-width=\"1.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M54.0 27.5L53.4 32.5M57.4 28.0L56.4 32.9M60.8 28.5L59.4 33.3M64.2 29.0L62.4 33.7M67.6 29.5L65.4 34.1M71.0 30.0L68.4 34.5\" fill=\"none\" stroke=\"#1b1512\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M75 40L55 48.5L56.5 52L74 45.5Z\" fill=\"#1b1512\"/><path d=\"M71.5 50Q64 45 57 53Q64 59 71.5 50Z\" fill=\"#fff8e6\" stroke=\"#1b1512\" stroke-width=\"1.6\"/><circle cx=\"63\" cy=\"51.6\" r=\"2.9\" fill=\"#c2281d\"/><circle cx=\"63\" cy=\"51.6\" r=\"1.4\" fill=\"#1b1512\"/><path d=\"M70 55Q64 60.5 58 57\" fill=\"none\" stroke=\"#1b1512\" stroke-width=\"1.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M50 63C58 59 68 62 67 69C66 75 56 76 50 71.5Z\" fill=\"#fff8e6\" stroke=\"#1b1512\" stroke-width=\"1.7\"/><circle cx=\"57.0\" cy=\"67.0\" r=\".8\" fill=\"#1b1512\"/><circle cx=\"60.4\" cy=\"69.6\" r=\".8\" fill=\"#1b1512\"/><circle cx=\"63.8\" cy=\"67.0\" r=\".8\" fill=\"#1b1512\"/><path d=\"M65 67L87 61M65.5 69.5L88 70M65 72L85 78\" fill=\"none\" stroke=\"#1b1512\" stroke-width=\"1\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M22.5 44.0L30.0 42.5M22.75 47.6L30.3 46.3M23.0 51.2L30.6 50.1M23.25 54.8L30.9 53.9M23.5 58.4L31.2 57.7M23.75 62.0L31.5 61.5\" fill=\"none\" stroke=\"#1b1512\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M28.0 66L34.0 63.0M29.6 68L35.4 65.1M31.2 70L36.8 67.2M32.8 72L38.2 69.3M34.4 74L39.6 71.4\" fill=\"none\" stroke=\"#1b1512\" stroke-width=\"1.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M46.0 27.5L46.6 32.5M42.6 28.0L43.6 32.9M39.2 28.5L40.6 33.3M35.8 29.0L37.6 33.7M32.4 29.5L34.6 34.1M29.0 30.0L31.6 34.5\" fill=\"none\" stroke=\"#1b1512\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M25 40L45 48.5L43.5 52L26 45.5Z\" fill=\"#1b1512\"/><path d=\"M28.5 50Q36 45 43 53Q36 59 28.5 50Z\" fill=\"#fff8e6\" stroke=\"#1b1512\" stroke-width=\"1.6\"/><circle cx=\"37\" cy=\"51.6\" r=\"2.9\" fill=\"#c2281d\"/><circle cx=\"37\" cy=\"51.6\" r=\"1.4\" fill=\"#1b1512\"/><path d=\"M30 55Q36 60.5 42 57\" fill=\"none\" stroke=\"#1b1512\" stroke-width=\"1.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M50 63C42 59 32 62 33 69C34 75 44 76 50 71.5Z\" fill=\"#fff8e6\" stroke=\"#1b1512\" stroke-width=\"1.7\"/><circle cx=\"43.0\" cy=\"67.0\" r=\".8\" fill=\"#1b1512\"/><circle cx=\"39.6\" cy=\"69.6\" r=\".8\" fill=\"#1b1512\"/><circle cx=\"36.2\" cy=\"67.0\" r=\".8\" fill=\"#1b1512\"/><path d=\"M35 67L13 61M34.5 69.5L12 70M35 72L15 78\" fill=\"none\" stroke=\"#1b1512\" stroke-width=\"1\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M66 38L72 60M64.6 45l6-1.6M66.6 53l6-1.6\" fill=\"none\" stroke=\"#c2281d\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M43.5 61Q50 56.5 56.5 61Q55 68 50 68.5Q45 68 43.5 61Z\" fill=\"#1b1512\"/><path d=\"M46 61.4q2.4-1.8 5-1.2\" stroke=\"#f1e3c2\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M39 73.5Q50 78.5 61 73.5Q58 82 50 82.5Q42 82 39 73.5Z\" fill=\"#1b1512\"/><path d=\"M46 75.6h4v6.6l-3-.6z\" fill=\"#fff8e6\" stroke=\"#1b1512\" stroke-width=\".9\"/><path d=\"M50 75.6h4l-1 6-3 .6z\" fill=\"#efa32c\" stroke=\"#1b1512\" stroke-width=\".9\"/><path d=\"M27 30L20 6L36 16L50 1L64 16L80 6L73 30Q50 21 27 30Z\" fill=\"#1b1512\"/><path d=\"M30.4 25.5L25 11.5L37 20L50 6.5L63 20L75 11.5L69.6 25.5Q50 18.4 30.4 25.5Z\" fill=\"#efa32c\"/><path d=\"M31 27.4Q50 20.4 69 27.4\" fill=\"none\" stroke=\"#f1e3c2\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"20\" cy=\"6\" r=\"2.8\" fill=\"#f1e3c2\" stroke=\"#1b1512\" stroke-width=\"1.4\"/><circle cx=\"50\" cy=\"2.6\" r=\"3\" fill=\"#f1e3c2\" stroke=\"#1b1512\" stroke-width=\"1.4\"/><circle cx=\"80\" cy=\"6\" r=\"2.8\" fill=\"#f1e3c2\" stroke=\"#1b1512\" stroke-width=\"1.4\"/><circle cx=\"50\" cy=\"15.6\" r=\"2.9\" fill=\"#c2281d\" stroke=\"#1b1512\" stroke-width=\"1.4\"/><circle cx=\"36.5\" cy=\"21.2\" r=\"1.7\" fill=\"#1b1512\" stroke=\"#1b1512\" stroke-width=\"1.4\"/><circle cx=\"63.5\" cy=\"21.2\" r=\"1.7\" fill=\"#1b1512\" stroke=\"#1b1512\" stroke-width=\"1.4\"/></svg>";

/* ---------- соперники ---------- */
// оттиски хозяев: l-* в рост, h-* голова. src(k) — путь к файлу с номером версии
const src=n=>`img/${n}.webp${window.VER?'?v='+window.VER:''}`,HOST=['owl','shuler','dog','fox','raven','shark'],IMG={};
const pics=()=>Promise.race([Promise.all(['speck',...HOST.map(k=>'l-'+k)].map(n=>new Promise(ok=>{const i=new Image;i.onload=()=>{IMG[n]=i;ok()};i.onerror=ok;i.src=src(n)}))),new Promise(ok=>setTimeout(ok,6000))]);
const face=k=>HOST.includes(k)?`<img src="${src('h-'+k)}" alt="">`:RAT;
const port=k=>HOST.includes(k)?`<img class="port" src="${src('l-'+k)}" alt="">`:RAT;
// хозяин на афише: лучи, портрет, имя
const bill=(k,t)=>`<div class="bill">${RAYS}${port(k)}<h2>${t}</h2></div>`;
const TGT=[1400,2500,4000,8000,60000,200000],TGT2=[1e6,6e6,3e7,1.5e8,4e8,6e8],KT=3e5;
const FOES=[
{n:'Тётя Роза',a:'owl',s:'Новенький? Садись, милый. Проиграешь — помоешь стаканы.',t:TGT[0],b:'short',r:['','Подсматривает: прицел не показывает отскоки.','Сбивает с толку: прицел совсем короткий.']},
{n:'Крысиный Шулер',a:'shuler',s:'Шары не краденые. Почти все.',t:TGT[1],b:'steal',r:['После каждого удара крадёт со стола 1 шар.','После каждого удара крадёт 2 шара.','После каждого удара крадёт 3 шара.']},
{n:'Бульдог Барни',a:'dog',s:'Стол ровный. Это я облокотился.',t:TGT[2],b:'tilt',r:['Барни облокотился на стол: шары сносит по стрелке.','Барни навалился: шары сильно сносит по стрелке.','Барни улёгся на стол: сносит всё, что катится.']},
{n:'Хитрый Лис',a:'fox',s:'Рискни. Ну рискни же. Я никому не скажу.',t:TGT[3],b:'bet',r:['Ставка: банк отдаст только после 2 ударов.','Ставка: банк отдаст только после 3 ударов.','Ставка: банк отдаст только после 4 ударов.']},
{n:'Барон Ворон',a:'raven',s:'Свет — для слабаков. Я вижу и в дыму.',t:TGT[4],b:'dark',r:['Света нет: шары видно, только пока их бьют.','Совсем темно: видно только у самого битка.','Хоть глаз выколи: видно только заказ.']},
{n:'Акула Сэм',a:'shark',s:'Одна луза моя. Что упало, то съел.',t:TGT[5],b:'eat',r:['Зубастая луза режет множитель вдвое.','Две зубастые лузы режут множитель вдвое.','Три зубастые лузы режут множитель вдвое.']}];
const KING={n:'Дон Крысон',a:'rat',s:'Шестерых обыграл? Они мне кии натирают.',t:KT,ir:'Каждый удар правило новое: то стол кренится, то гаснет свет, то луза отращивает зубы.'};
// хозяин подполья садится седьмым, если на стене славы висят все шесть суперкарт; счёт кругов дальше сдвигается на один стол
const kingNow=()=>!!S.kg&&S.round==6,turn=()=>S.round-(S.kg&&S.round>6?1:0);
const HARD=1.3; // злой стол: сумма больше и правило на круг строже
const foe=()=>{if(kingNow())return{...KING,lv:0,b:S.kb,r:FOES.find(f=>f.b==S.kb).r[0]};const q=turn(),n=q%6,f=FOES[S.ord?S.ord[n]:n],c=q/6|0,lv=Math.min(2,c+(S.hard?1:0)),t=c?TGT2[n]*Math.pow(100,c-1):FOES[n].t;return{...f,c,lv,b:f.r[lv]?f.b:'',r:f.r[lv],t:S.hard?Math.round(t*HARD/500)*500:t}};
// зубастые лузы: в первом круге одна, потом две и три
const eats=i=>{const f=foe();return f.b=='eat'&&(S.eat==i||f.lv>0&&i==1-S.eat||f.lv>1&&i==2+S.eat)};
// промах сжигает часть банка: на первом столе ничего, дальше четверть, треть, половину
const missQ=()=>S.kit=='dare'?foe().c>1?[2/3,'две трети','⅔']:[.5,'половину','½']:S.round<1?null:kingNow()?[1/3,'треть','⅓']:[[.25,'четверть','¼'],[1/3,'треть','⅓'],[.5,'половину','½']][Math.min(2,foe().c)];
// у Лисы банк заперт, пока не сделано нужное число ударов; после последнего удара он отдаётся всегда
const held=()=>{const f=foe();return f.b=='bet'&&S.shots>0?Math.max(0,2+f.lv-(S.bs||0)):0};
const newRule=()=>{S.kb=pick(['tilt','dark','eat'].filter(b=>b!=S.kb))};

/* ---------- шары и товары ---------- */
const BALL={plain:['Обычный шар','Ещё один шар, который можно забить.',2],bomb:['Бомба','От удара взрывается и расшвыривает соседей.',4],doll:['Матрёшка','От сильного удара распадается на две, а те ещё на две.',5],magnet:['Магнит','Задели — стягивает всех к себе.',4],ghost:['Призрак','Сквозь него пролетают, а он летит следом. +30.',3]};
const MOD={spring:['Борт-батут','Один борт бьёт сильнее и даёт +1 к множителю за отскок.',4,4],cannon:['Луза-пушка','Одна луза стреляет шаром обратно. Даже битком!',5,6],oil:['Масло','Шары катятся заметно дольше.',4,3],energy:['Вторая смена','+10 энергии на старте каждого удара.',4,6],cue:['Тяжёлый кий','+1 к начальному множителю каждого удара.',5,3]};
let lastLay=store.get('luza.lay')||'';
// кии с характером: выбираешь один на вечер, открываются победами (need — столов за вечер)
const cuL='<path d="M5 45L42 5" stroke="#1b1512" stroke-width="6"/><path d="M6 44L41 6" stroke="#f1e3c2" stroke-width="2"/>';
const KITS={
wood:{n:'Дежурный',need:0,up:'Обычный кий без сюрпризов.',i:cuL+'<circle cx="35" cy="35" r="8" fill="#f1e3c2" stroke="#1b1512" stroke-width="3"/>'},
bomb:{n:'Подрывник',need:1,up:'Начинаешь с тремя бомбами вместо одной.',dn:'На стол 4 удара вместо 5, и нет матрёшки.',i:cuL+'<circle cx="31" cy="32" r="12" fill="#1b1512"/><path d="M36 21Q40 13 45 17" stroke="#1b1512" stroke-width="3" fill="none"/><path d="M45 10l1.500 5 5 1-4 3 1 5-4-3-4 2 1-5-3-4 5 0z" fill="#efa32c"/><circle cx="27" cy="28" r="3" fill="#f1e3c2"/>'},
aim:{n:'Снайпер',need:2,up:'Точный удар зажигает цепочку на 8 шаров вместо 5.',dn:'Энергии на старте меньше: 16 вместо 24.',i:cuL+'<circle cx="28" cy="28" r="13" fill="#f1e3c2" stroke="#1b1512" stroke-width="3.500"/><path d="M28 9V21M28 35V47M9 28H21M35 28H47" stroke="#1b1512" stroke-width="3.500"/><circle cx="28" cy="28" r="4" fill="#c2281d"/>'},
dare:{n:'Сорвиголова',need:3,up:'Каждый рискованный удар подряд даёт +2 к множителю вместо +1.',dn:'Промах сжигает половину банка, и с первого же стола.',i:cuL+'<rect x="17" y="18" width="25" height="25" rx="3" fill="#c2281d" stroke="#1b1512" stroke-width="3.500" transform="rotate(-12 30 30)"/><g fill="#f1e3c2"><circle cx="23" cy="26" r="2.600"/><circle cx="30" cy="31" r="2.600"/><circle cx="37" cy="36" r="2.600"/><circle cx="35" cy="23" r="2.600"/><circle cx="25" cy="38" r="2.600"/></g>'},
trade:{n:'Барыга',need:5,up:'5 жетонов на старте, и вечер начинается с «Чёрного хода».',dn:'После победы карта из двух, а не из трёх, и на 2 жетона меньше: доля поставщика.',i:cuL+'<circle cx="29" cy="31" r="13" fill="#c2281d" stroke="#1b1512" stroke-width="3.500"/><circle cx="29" cy="31" r="7" fill="#f1e3c2" stroke="#1b1512" stroke-width="2.500"/><path d="M29 18V23M29 39V44M16 31H21M37 31H42" stroke="#f1e3c2" stroke-width="4"/>'}};
const vs=q=>`<svg viewBox="0 0 48 48" aria-hidden="true">${q}</svg>`,kitOn=k=>(P.st.foes||0)>=KITS[k].need;
const kitT=k=>`<span>${KITS[k].up}</span>${KITS[k].dn?`<em class="dn">${KITS[k].dn}</em>`:''}`;
const fresh=(kit='wood')=>({kit,ord:null,hard:0,path:-1,ev:null,le:'',nx:{},bsh:0,bm:0,rec:0,...base0(),...(kit=='bomb'?{deck:['plain','plain','plain','plain','bomb','bomb','bomb']}:kit=='trade'?{money:5}:{})});
const base0=()=>({round:0,money:0,deck:['plain','plain','plain','plain','plain','bomb','doll'],mods:{spring:0,cannon:0,oil:0,energy:0,cue:0},score:0,shots:6,pot:0,heat:0,phase:'menu',tilt:0,eat:0,offers:[],cards:{},fused:{},used:0,hole:-1,pick:null,msg:'',lay:lastLay,fst:true,seen:[],rush:false,safe:false,swept:false,kg:0,kb:'tilt',bs:0,v:3,upg:0});
let S=fresh(),balls=[],fx=[],sparks=[],chips=0,mult=1,energy=0,events=0,rollT=0,shake=0,shotPots=0,aim=null,ang=-Math.PI/2,pow=.7,keys=false,scratch=false,near=false,best=+store.get('luza.best')||0;
const maxS=()=>Math.max(1,5-has('allin')-(S.kit=='bomb'?1:0)-(S.nx.cut||0));let eTop=24;
const POCK=[[-3,-3,27],[W+3,-3,27],[-3,H+3,27],[W+3,H+3,27],[-9,H/2,25],[W+9,H/2,25]];
const CAN=[4,5,0,1,2,3],SPR=['l','r','t','b'];
const COL=['#e9b52f','#2f62b8','#d8432f','#6b3c94','#e3752a','#3a9a68','#8c2635'];
const mk=(k,x,y,o={})=>({k,x,y,vx:0,vy:0,r:R,c:pick(COL),lv:3,cd:0,mag:0,glow:0,shots:0,used:false,a:0,...o});
function separate(){for(let i=0;i<balls.length;i++)for(let j=i+1;j<balls.length;j++){const a=balls[i],b=balls[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01,o=a.r+b.r+.4-d;if(o>0){const m=a.k=='cue'?0:b.k=='cue'?1:.5;a.x-=dx/d*o*m;a.y-=dy/d*o*m;b.x+=dx/d*o*(1-m);b.y+=dy/d*o*(1-m)}}
 for(const b of balls){b.x=Math.max(b.r,Math.min(W-b.r,b.x));b.y=Math.max(b.r,Math.min(H-b.r,b.y))}}
const cue=()=>balls.find(b=>b.k=='cue');
function putCue(){let x=W/2,y=H-150;for(let i=0;i<60&&balls.some(b=>Math.hypot(b.x-x,b.y-y)<b.r+R+3);i++){x=rnd(60,W-60);y=rnd(H-210,H-60)}balls.push(mk('cue',x,y))}
function table(){balls=[];fx=[];sparks=[];POCK.forEach((p,i)=>p[2]=(i<4?27:25)+(has('wide')?1+2*has('wide'):0));S.seen=[];S.rush=S.used=0;S.safe=S.swept=false;S.tilt=pick([0,1,2,3])*Math.PI/2;S.eat=pick([0,1]);newRule();putCue();rack();chips=0;mult=1;energy=eTop=startE();newOrder();paint()}

/* ---------- копилка, витрина, задания ---------- */
const TRAIL={none:null,smoke:['#f1e3c2','#d9c495'],fire:['#fbf2dc','#efa32c','#e2621e','#1b1512'],rainbow:['#efa32c','#f1e3c2','#2f7fa3','#4d9a63','#1b1512']};
const BOOM={sparks:[OCH,PAP],confetti:[PAP,INK,OCH,'#2f7fa3','#4d9a63'],coins:[OCH],hearts:[PAP,INK]};
const WARE={ball:['Биток',{classic:['Классика',0],melon:['Арбуз',60],eye:['Глазище',140],donut:['Пончик',260],gold:['Золотой',600],king:['Корона',1/0]}],
cue:['Вид кия',{wood:['Дерево',0],candy:['Леденец',60],bone:['Костяной',160],laser:['Лазер',350]}],
felt:['Сукно',{green:['Красное',0],wine:['Винное',80],blue:['Морское',80],chess:['Шахматы',280],space:['Космос',500]}],
trail:['След',{none:['Без следа',0],smoke:['Дымок',50],fire:['Пламя',180],rainbow:['Радуга',400]}],
boom:['Салют',{sparks:['Искры',0],confetti:['Конфетти',70],coins:['Монетки',180],hearts:['Сердечки',320]}]};
const GOALS=[['Обыграй Тётю Розу','foes',1,2],['Забей 3 шара одним ударом','pots1',3,3],['Набери 10 000 одним ударом','shot',1e4,3],['Забери банк после трёх ударов подряд','heat',3,4],['Обыграй трёх хозяев за вечер','foes',3,4],['Разгони множитель до ×100','mult',100,5],['Взорви 30 бомб','bombs',30,7],['Забей 100 шаров','pots',100,8],['Выиграй стол не больше чем за 2 удара','one',1,8],['Набери 100 000 одним ударом','shot',1e5,8],['Обыграй всех шестерых','foes',6,20],['Набери 1 000 000 одним ударом','shot',1e6,20],['Выполни 10 заказов','t:Заказ',10,8],['Сделай 5 дуплетов','t:Дуплет',5,5],['Сделай 3 передачи','t:Передача',3,7],['Собери 5 карт за вечер','cards',5,5],['Очисти стол полностью','swept',1,5],['Собери суперкарту','fuses',1,7],['Собери все шесть суперкарт','fuses',6,20],['Обыграй хозяина подполья','king',1,30]];
let P={coins:0,own:[],on:{ball:'classic',cue:'wood',felt:'green',trail:'none',boom:'sparks'},st:{},done:[],v2:1,era:3};
try{const o=JSON.parse(store.get('luza.profile'));if(o?o.era!==3:best||store.get('luza.run')){store.set('luza.old',JSON.stringify({p:o,best}));best=0;store.set('luza.best',0);store.set('luza.run','-');store.set('luza.profile',JSON.stringify(P))}else if(o){P={...P,...o,on:{...P.on,...o.on}};for(const t in WARE)if(!WARE[t][1][P.on[t]])P.on[t]=Object.keys(WARE[t][1])[0]}}catch(e){}
const upd=()=>{if(P.v2)return;P.v2=1;P.old=best;best=0;store.set('luza.best',0);save()};
const save=()=>store.set('luza.profile',JSON.stringify(P)),stat=(k,v)=>{P.st[k]=Math.max(P.st[k]||0,v)},inc=k=>{P.st[k]=(P.st[k]||0)+1};
const cn=n=>`${fmt(n)} ${pl(n,'монета','монеты','монет')}`;
let toastQ=[],toastOn=false;
function toast(t){if(t)toastQ.push(t);if(toastOn||!toastQ.length)return;toastOn=true;const e=$('toast');e.textContent=toastQ.shift();e.hidden=false;play('trick',{g:.5,i:1});setTimeout(()=>{e.hidden=true;toastOn=false;toast()},2300)}
function goals(){GOALS.forEach((g,i)=>{if(!P.done.includes(i)&&(P.st[g[1]]||0)>=g[2]){P.done.push(i);P.coins+=g[3];toast(`Задание готово, +${cn(g[3])}. ${g[0]}`)}});save()}
const purse=()=>`<span class="purse">${can('coin')}<b>${fmt(P.coins)}</b></span>`;


function ware(t,back){show(`<div class="row"><h2>Магазин</h2>${purse()}</div><div class="tabs">${Object.keys(WARE).map(k=>`<button class="${k==t?'':'alt'}" data-t="${k}" aria-pressed="${k==t}">${WARE[k][0]}</button>`).join('')}</div><div class="shop">${Object.entries(WARE[t][1]).map(([k,[n,c]])=>{const id=t+':'+k,own=!c||P.own.includes(id),on=P.on[t]==k;return`<button data-w="${k}" class="${on?'on':''}" ${!own&&P.coins<c?'disabled':''}>${can(id)}<strong>${n}</strong><b>${on?'Выбрано':own?'Надеть':c<1/0?cn(c):'Приз за хозяина подполья'}</b></button>`}).join('')}</div><p class="sm">Вещи меняют только вид. Монеты дают за выигранные столы и задания.</p><button id="bk">Назад</button>`);
 for(const b of $('card').querySelectorAll('[data-t]'))b.onclick=()=>ware(b.dataset.t,back);
 for(const b of $('card').querySelectorAll('[data-w]'))b.onclick=()=>{wake();const k=b.dataset.w,id=t+':'+k,c=WARE[t][1][k][1];if(c&&!P.own.includes(id)){if(P.coins<c)return;P.coins-=c;P.own.push(id);play('chips',{g:.6})}P.on[t]=k;save();paint();ware(t,back)};
 $('bk').onclick=back}
function tasks(back){show(`<div class="row"><h2>Задания</h2>${purse()}</div><ul class="goals">${GOALS.map((g,i)=>({g,d:P.done.includes(i)})).sort((a,b)=>a.d-b.d).map(({g,d})=>{const v=Math.min(g[2],P.st[g[1]]||0);return`<li class="${d?'done':''}"><span>${g[0]}</span><b>${d?'Готово':'+'+g[3]}</b><div class="bar"><i style="width:${v/g[2]*100}%"></i></div></li>`}).join('')}</ul><button id="bk">Назад</button>`);$('bk').onclick=back}

function wall(back){const n=P.st.fuses||0,k=P.st.king||0,up=n>=6;
 show(`<h2 class="ctr">Стена славы</h2><div class="boss${up?'':' off'}"><span class="bf">${face('rat')}</span><div><strong>${up?KING.n:'Кто это?'}</strong><p>${k?`Хозяин подполья. Обыгран ${k} ${pl(k,'раз','раза','раз')}.`:up?'Хозяин всего подполья. Обыграй шестерых за вечер, и он сядет играть сам.':'Он выходит только к тем, кто собрал все шесть суперкарт.'}</p></div></div><div class="wall">${Object.keys(FUSE).map(q=>{const c=P.st['f:'+q]||0;return`<div class="fr${c?'':' off'}"><span class="art" data-r="${c?3:0}">${c?cimg(q):'?'}</span><strong>${CARDS[q][0].replace('бомбардировка','бомбар&shy;дировка')}</strong><small>${c?`Собрана ${c} ${pl(c,'раз','раза','раз')}`:FUSE[q].map(x=>CARDS[x][0]).join(' + ')}</small></div>`}).join('')}</div><p class="sm">Собери суперкарту хоть раз, и её портрет останется здесь навсегда.</p>${P.top?'<button class="alt" id="ps">Афиша лучшего вечера</button>':''}<button id="bk">Назад</button>`);$('bk').onclick=back;if($('ps'))$('ps').onclick=()=>poster({...P.top,rec:0},()=>wall(back))}
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let rankN=0;
function ranks(back,set){const id=++rankN,head='<h2 class="ctr">Рейтинг</h2>',foot='<button id="bk">Назад</button>',end=()=>{$('bk').onclick=()=>{rankN++;back()}};
 if(!window.RATE){show(`${head}<p class="ctr">Общий рейтинг скоро откроется.</p><p class="ctr">${best?`Твой результат уже записан: <b>${best}</b> ${pl(best,'стол','стола','столов')} за вечер.`:'Пройди хотя бы один стол, и твой результат попадёт в него первым.'}</p>${foot}`);return end()}
 show(head+'<p class="ctr" role="status">Смотрим в журнал…</p>'+foot);end();
 RATE.load(set).then(d=>{if(id!=rankN)return;const row=(x,me)=>`<li class="${me?'me':''}"><i>${x.p}</i><span>${esc(x.n)}</span><b>${x.r} ${pl(x.r,'стол','стола','столов')}</b><small>лучший удар ${fmt(x.s)}</small></li>`,m=d.me;
  show(`${head}<p class="sm ctr">Чем больше столов за вечер, тем выше. При равенстве решает лучший удар.</p>${d.top.length?`<ol class="ranks">${d.top.map(x=>row(x,m&&!m.h&&x.p==m.p)).join('')}${m&&!m.h&&m.p>d.top.length?'<li class="gap">…</li>'+row(m,1):''}</ol>`:'<p class="ctr">Пока пусто. Выиграй стол и стань первым.</p>'}${m?`${m.h?'<p class="ctr">Сейчас тебя в рейтинге не видно.</p>':''}<button class="alt" id="hd">${m.h?'Показать меня в рейтинге':'Скрыть меня из рейтинга'}</button>`:''}${foot}`);end();if($('hd'))$('hd').onclick=()=>ranks(back,m.h?0:1);
 }).catch(e=>{if(id!=rankN)return;show(`${head}<p class="ctr">${e&&e.message=='tg'?'Рейтинг работает только в Telegram. Открой игру через бота @fire_pool_bot.':'Журнал не открылся. Проверь интернет и попробуй ещё раз.'}</p>${e&&e.message=='tg'?'':'<button class="alt" id="ag">Ещё раз</button>'}${foot}`);end();if($('ag'))$('ag').onclick=()=>ranks(back,set)})}

/* ---------- заказ и трюки ---------- */
let winds=0,rails=0,lastPot=-9,order=null,order2=null,brk=true,isBrk=false,first=null,preW=0,touched=null,tricks=[],kinged=false;
const startE=()=>(S.kit=='aim'?16:24)+10*S.mods.energy;
const clear=(x0,y0,x1,y1,pad,skip)=>{const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)||1;return!balls.some(b=>{if(skip.includes(b)||b.k=='ghost')return false;const t=((b.x-x0)*dx+(b.y-y0)*dy)/L;if(t<0||t>L)return false;return Math.abs((b.x-x0)*dy-(b.y-y0)*dx)/L<b.r+pad-.5})};
// Все прямые удары, которые можно сыграть: какой шар, в какую лузу, под каким углом бить
function plays(){const c=cue(),out=[];if(!c)return out;
 for(const b of balls){if(b.k=='cue'||b.k=='ghost')continue;for(let i=0;i<6;i++){if(eats(i))continue;const p=POCK[i],px=Math.max(4,Math.min(W-4,p[0])),py=Math.max(4,Math.min(H-4,p[1])),dx=px-b.x,dy=py-b.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;if(i>3&&Math.abs(ux)<.5)continue;
  const gx=b.x-ux*(b.r+R),gy=b.y-uy*(b.r+R);if(gx<R||gx>W-R||gy<R||gy>H-R)continue;const ex=gx-c.x,ey=gy-c.y,e=Math.hypot(ex,ey)||1,cos=(ex*ux+ey*uy)/e;if(cos<.5)continue;
  if(!clear(b.x,b.y,px,py,b.r,[b,c])||!clear(c.x,c.y,gx,gy,R,[b,c]))continue;out.push({b,p:i,a:Math.atan2(ey,ex),e:(d+e*.6)/cos})}}
 return out.sort((a,b)=>a.e-b.e)}
const orders=()=>[order,order2];
function newOrder(){order=order2=null;S.hole=-1;for(const b of balls)b.ord=0;const all=brk?[]:plays();
 if(all.length){const o=pick(all.slice(0,5));o.b.ord=1;order={b:o.b,p:o.p,id:1};if(has('client')){const q=all.filter(x=>x.b!=o.b).slice(0,5);if(q.length){const z=pick(q);z.b.ord=2;order2={b:z.b,p:z.p,id:2}}}}
 if(has('hole'))S.hole=order?order.p:pick([0,1,2,3].filter(i=>!eats(i)))}
const TK={'Заказ':()=>5+3*has('tip'),'Чисто':()=>2+2*has('clean'),'Дуплет':()=>3+3*has('dup'),'От борта':()=>3+4*has('ric'),'Передача':()=>3+6*has('team'),'Пара':()=>2,'Хет-трик':()=>3,'Чистка':()=>5,'Король':()=>10};
function trick(n){const k=TK[n]();mult=Math.ceil(mult*k);chips+=50*has('show');if(!S.seen.includes(n))S.seen.push(n);if(n=='Заказ'&&(S.rush|0)<(has('client')?3:has('rush'))){S.rush=(S.rush|0)+1;pop(W/2,H*.3,'Старт +3',PAP,26)}tricks.push(n);inc('t:'+n);fx.push({x:W/2,y:H*.36+34*((tricks.length-1)%5),t:n+' ×'+k,c:n=='Заказ'?OCH:PAP,s:n=='Заказ'?34:28,l:1.6,hold:1});sTrick(tricks.length-1)}
function judge(b,i){ // шар b упал в лузу i
 if(isBrk)return;
 for(const o of[order,order2])if(o&&b.ord===o.id&&o.p==i){for(const q of balls)if(q.ord===o.id)q.ord=0;if(o==order)order=null;else order2=null;trick('Заказ')}
 if(has('king')&&!kinged&&(b.wl||b==first&&preW)){kinged=true;trick('Король')}
 if(b.shots==0&&b.hits==1){
  if(b.by=='cue'&&b==first){if(preW)trick('От борта');if(b.wl)trick('Дуплет');if(!preW&&!b.wl&&touched.size==1)trick('Чисто')}
  else if(b.by&&b.by==first)trick('Передача')}
 if(shotPots==2)trick('Пара');if(shotPots==3)trick('Хет-трик');if(shotPots==5)trick('Чистка')}

/* ---------- карты усиления ---------- */
const cb=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x-r*.35}" cy="${y-r*.4}" r="${r*.24}" fill="#fff" stroke="none"/>`,
 cp=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#e2ab4a"/><circle cx="${x}" cy="${y}" r="${r*.72}" fill="#120607"/>`,
 ca=(d,c='#fff6e0',w=4)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
 cf=(d,c)=>`<path d="${d}" fill="${c}"/>`,cr=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`,
 cBomb=(x,y,r)=>`${cb(x,y,r,'#1d1719')}<circle cx="${x}" cy="${y+1}" r="${r*.4}" fill="#e2452f"/>${ca(`M${x+r*.6} ${y-r*.7}q4-7 8-4`,'#e8cfa0',3)}<circle cx="${x+r*.6+9}" cy="${y-r*.7-4}" r="3" fill="#ffb03c"/>`;
// ключ: [название, что делает, редкость (0 обычная, 1 редкая, 2 легендарная), сколько раз можно взять, цвет, рисунок]
const CARDS={
rail:['Жёсткие борта','Отскок от борта даёт +30 очков вместо +15.',0,3,'#2c6a4c',cr(4,4,9,40,'#8a4a29')+ca('M42 10L17 24L42 38')+cb(38,38,7,'#e9b52f')],
pong:['Пинг-понг','Каждый 4-й отскок за удар даёт +1 к множителю.',1,3,'#2c6a4c',cr(3,4,8,40,'#8a4a29')+cr(37,4,8,40,'#8a4a29')+ca('M14 8L34 18L14 28L34 38','#7de0b0')],
dup:['Мастер дуплета','Трюк «Дуплет» сильнее на 3: ×6 вместо ×3.',0,3,'#2c6a4c',cr(4,3,40,8,'#8a4a29')+ca('M8 36L22 14L34 32')+cp(38,38,8)+cb(8,38,6,'#d8432f')],
ric:['Рикошет','Трюк «От борта» сильнее на 5: ×8 вместо ×3.',0,3,'#2c6a4c',cr(4,37,40,8,'#8a4a29')+ca('M8 12L22 34L38 12')+cb(8,11,7,'#fbf1dc')+cb(39,11,6,'#2f62b8')],
deep:['Глубокие лузы','Каждый шар в лузе даёт ещё +60 очков.',0,3,'#7a4a18',cp(24,24,20)+ca('M24 14V32M17 26L24 33L31 26','#ffd263')],
wide:['Широкие лузы','Все лузы становятся шире.',1,3,'#7a4a18',cp(24,24,13)+ca('M8 17L2 24L8 31M40 17L46 24L40 31')],
corner:['Угловой игрок','Шар в угловой лузе даёт ×2,5 вместо ×2.',0,1,'#7a4a18',cf('M3 3H45V14H14V45H3Z','#8a4a29')+cp(14,14,11)+cb(34,34,8,'#6b3c94')],
side:['Серединка','Шар в средней лузе даёт ×3 вместо ×2.',0,1,'#7a4a18',cr(3,3,10,42,'#8a4a29')+cp(12,24,11)+cb(36,24,8,'#3a9a68')+ca('M27 24H26')],
crowd:['Полный стол','На стол добавляются 5 обычных шаров.',1,2,'#6d2c4a',cb(24,11,8,'#e9b52f')+cb(14,26,8,'#2f62b8')+cb(34,26,8,'#d8432f')+cb(10,40,6,'#3a9a68')+cb(38,40,6,'#6b3c94')],
sap:['Сапёр','Взрыв бомбы даёт +200 очков вместо +50 и бьёт дальше.',0,3,'#6d2c4a',cf('M24 2L29 14L41 8L37 20L47 25L36 30L40 42L28 37L23 47L18 36L6 40L11 28L1 23L13 18L8 6L20 13Z','#ff9a3c')+cBomb(23,26,11)],
twice:['Двойной заряд','Каждая бомба взрывается дважды за удар.',1,3,'#6d2c4a',cBomb(15,30,12)+cBomb(33,20,10)],
box:['Посылка','На стол добавляются бомба и магнит.',1,2,'#6d2c4a',cr(6,18,36,26,'#b06a35')+cr(4,12,40,9,'#cf8446')+cr(20,12,8,32,'#e2452f')+ca('M24 11Q12-2 12 8Q14 12 24 11Q34 12 36 8Q36-2 24 11','#e2452f')],
spirit:['Дух бара','+2 призрака на стол, пролёт даёт +50 очков вместо +30.',0,2,'#6d2c4a',cf('M8 44V22Q8 4 24 4T40 22V44L34 38L29 44L24 38L19 44L14 38Z','#d9f0ee')+'<circle cx="18" cy="21" r="3.5" fill="#1b2a30"/><circle cx="30" cy="21" r="3.5" fill="#1b2a30"/><ellipse cx="24" cy="30" rx="3" ry="4" fill="#1b2a30"/>'],
tip:['Щедрый хозяин','Заказ сильнее на 3: ×8 вместо ×5.',0,3,'#1f5a6b',cr(8,34,32,8,'#a86a14')+cr(8,26,32,7,'#ffd263')+cr(8,18,32,7,'#f0b52c')+cr(8,10,32,7,'#ffd263')+ca('M24 4V6','#ffd263')],
rush:['Срочный заказ','Первый выполненный заказ даёт +3 к начальному множителю до конца стола.',1,3,'#1f5a6b','<circle cx="24" cy="26" r="18" fill="#e2ab4a"/><circle cx="24" cy="26" r="14" fill="#fff6e0"/>'+cr(20,2,8,6,'#e2ab4a')+ca('M24 17V26L31 30','#d8432f')],
clean:['Чистюля','Трюк «Чисто» сильнее на 2: ×4 вместо ×2.',0,2,'#1f5a6b',cb(20,28,15,'#2f62b8')+cf('M37 2L40 11L48 14L40 17L37 26L34 17L26 14L34 11Z','#ffe39a')],
team:['Командная игра','Трюк «Передача» сильнее на 6: ×9 вместо ×3.',0,2,'#1f5a6b',cb(8,38,7,'#fbf1dc')+cb(23,24,8,'#e3752a')+cb(39,10,8,'#3a9a68')+ca('M30 34H42V26','#ffd263')],
show:['Шоумен','Каждый трюк и заказ дают ещё +50 очков.',0,2,'#1f5a6b',cr(4,34,40,6,'#1d1719')+cr(12,8,24,28,'#1d1719')+cr(12,26,24,6,'#d8432f')+cf('M40 2L42 8L48 10L42 12L40 18L38 12L32 10L38 8Z','#ffe39a')],
coll:['Коллекционер','Каждый новый вид трюка за столом прибавляет +1 к начальному множителю.',1,1,'#1f5a6b','<g stroke="#2a1108" stroke-width="2"><rect x="5" y="12" width="20" height="28" rx="3" fill="#d8432f" transform="rotate(-14 15 26)"/><rect x="14" y="8" width="20" height="28" rx="3" fill="#ffd263"/><rect x="24" y="12" width="20" height="28" rx="3" fill="#7de0b0" transform="rotate(14 34 26)"/></g>'],
batt:['Батарейка','Забитый шар даёт +26 энергии вместо +14.',0,3,'#8a3a22',cr(4,13,36,24,'#fff6e0')+cr(40,20,5,10,'#fff6e0')+cr(8,17,8,16,'#3a9a68')+cr(18,17,8,16,'#3a9a68')+cr(28,17,8,16,'#7de0b0')],
wind:['Второе дыхание','Один раз за удар: энергия кончилась — получаешь ещё 20.',0,3,'#8a3a22',ca('M4 16H28Q36 16 36 10T28 4M4 26H38Q46 26 46 33T38 40M4 36H22Q28 36 28 41T22 46','#bfe8ff')],
start:['Громкий старт','Первый удар за столом: энергии вдвое больше и +3 к множителю.',0,2,'#8a3a22',cf('M28 1L8 27H21L15 47L40 18H26Z','#ffd263')],
aim:['Длинный прицел','Линия прицела показывает лишний отскок и дальше ведёт шар.',0,1,'#8a3a22','<circle cx="24" cy="24" r="16" fill="none" stroke="#fff6e0" stroke-width="4"/>'+ca('M24 2V14M24 34V46M2 24H14M34 24H46','#ffd263')+'<circle cx="24" cy="24" r="3" fill="#e2452f"/>'],
mag:['Магнитные лузы','Лузы притягивают катящиеся рядом шары, но не биток.',1,3,'#8a3a22',ca('M10 40V22A14 14 0 0 1 38 22V40','#e2452f',10)+cr(5,36,10,8,'#fff6e0')+cr(33,36,10,8,'#fff6e0')],
dare:['Азарт','Каждый рискованный удар подряд прибавляет ещё +1 к множителю.',1,2,'#5a2f86',cf('M24 2Q42 20 38 33Q35 46 24 46T10 33Q8 24 17 16Q18 24 23 24Q28 16 24 2Z','#ff6a3c')+cf('M25 24Q34 34 29 41Q24 46 19 41Q15 35 25 24Z','#ffd263')],
safe:['Страховка','Первый биток в лузе за столом не сжигает банк.',1,1,'#5a2f86',cf('M24 3L42 9V24Q42 38 24 46Q6 38 6 24V9Z','#4b8fc4')+cb(24,23,10,'#fbf1dc')],
last:['Последний шанс','Последний удар за столом приносит втрое больше.',1,1,'#5a2f86',cr(9,3,30,5,'#e2ab4a')+cr(9,40,30,5,'#e2ab4a')+cf('M12 8H36L26 24L36 40H12L22 24Z','#fff6e0')+cf('M16 14H32L24 23ZM15 40L24 30L33 40Z','#ff9a3c')],
allin:['Всё или ничего','Забитый шар умножает на 1 больше: ×3 вместо ×2. Но ударов на 1 меньше.',2,1,'#5a2f86','<circle cx="16" cy="32" r="13" fill="#d8432f"/><circle cx="16" cy="32" r="6" fill="#fff6e0"/><circle cx="32" cy="18" r="13" fill="#1d1719"/><circle cx="32" cy="18" r="6" fill="#ffd263"/>'],
echo:['Эхо','Каждый второй шар за удар умножает счёт дважды.',2,1,'#5a2f86',cb(12,24,8,'#ffd263')+ca('M24 14A14 14 0 0 1 24 34M32 8A22 22 0 0 1 32 40M40 3A30 30 0 0 1 40 45','#d9b8ff')],
jack:['Джекпот','Забил 3 шара за один удар — счёт удара ×4.',2,1,'#5a2f86',cf('M4 12L14 24L24 6L34 24L44 12L40 40H8Z','#ffd263')+cr(8,36,32,6,'#a86a14')+'<circle cx="24" cy="29" r="4" fill="#e2452f"/><circle cx="14" cy="30" r="3" fill="#4b8fc4"/><circle cx="34" cy="30" r="3" fill="#4b8fc4"/>']};
// суперкарты: получаются, когда собраны обе карты из FUSE
Object.assign(CARDS,{
madrail:['Бешеный борт','Каждый отскок даёт +1 к множителю, шары почти не теряют скорость о борта.',3,1,'linear-gradient(135deg,#1d7a4c,#c9a227)',cr(2,2,8,44,'#7de0b0')+cr(38,2,8,44,'#7de0b0')+ca('M12 8L36 15L12 23L36 31L12 39','#fff0a0')+cb(17,40,7,'#d8432f')],
carpet:['Ковровая бомбардировка','Взрыв поджигает соседние шары, и они тоже взрываются. +2 бомбы на стол.',3,1,'linear-gradient(135deg,#8c1f1f,#ff8a2c)',cf('M24 1L28 11L38 5L36 16L47 17L38 24L46 33L35 33L36 45L26 38L18 47L15 36L3 39L9 28L1 20L12 18L9 6L20 12Z','#ffd263')+cBomb(15,28,8)+cBomb(31,22,8)+cBomb(26,37,6)],
hole:['Чёрная дыра','Одна луза затягивает всё, что катится рядом. Она там, куда указывает заказ.',3,1,'linear-gradient(135deg,#2a1260,#1b6f8f)','<circle cx="24" cy="24" r="10" fill="#07030a"/>'+ca('M24 6A18 18 0 0 1 42 24M42 24A18 18 0 0 1 30 41M24 42A18 18 0 0 1 6 24M6 24A18 18 0 0 1 16 8','#b98cff',5)+ca('M24 13A11 11 0 0 1 35 24M24 35A11 11 0 0 1 13 24','#7de0d8',3)],
engine:['Вечный двигатель','Каждый шар в лузе разгоняет остальные и держит энергию ещё 4 секунды.',3,1,'linear-gradient(135deg,#7a2a12,#e2ab4a)',ca('M24 24C14 8 3 14 3 24S14 40 24 24S45 14 45 24S34 40 24 24','#fff0a0',6)+cf('M26 13L18 26H24L21 37L31 22H25Z','#ff6a3c')],
client:['Постоянный клиент','Сразу два заказа. Каждый выполненный даёт +3 к начальному множителю до конца стола, но не больше трёх раз.',3,1,'linear-gradient(135deg,#14606e,#d9a531)',cr(6,5,17,30,'#fff6e0')+cr(25,13,17,30,'#fff6e0')+cb(14,14,5,'#d8432f')+cb(34,22,5,'#4b8fc4')+ca('M10 25L13 29L19 23M29 33L32 37L38 31','#3a9a68',3)],
king:['Король рикошета','Забил шар от борта — ×10. Один раз за удар.',3,1,'linear-gradient(135deg,#4a2280,#d9a531)',cf('M5 14L15 24L24 7L33 24L43 14L40 34H8Z','#ffd263')+cr(4,38,40,7,'#8a4a29')+ca('M12 31L24 37L36 27','#fff6e0',3)+cb(37,25,5,'#d8432f')]});
// рисунки карт печатаются теми же красками: тёплое красным, холодное и дерево чёрным, светлое бумагой
{const lum=h=>{const[a,b,c]=[1,3,5].map(i=>parseInt(h.length<5?h[(i+1)/2].repeat(2):h.slice(i,i+2),16));return[a,b,c,(a*.3+b*.59+c*.11)/255]};
const kind=h=>{const[a,b,c,l]=lum(h);return l<.2?'k':Math.min(a,b,c)>185||a>235&&b>200?'w':a>205&&b<175||a>190&&b<110?'r':a>200&&b>155?'w':'k'};
for(const k in CARDS)CARDS[k][5]='<g stroke="#1b1512" stroke-width="1.7" stroke-linejoin="round">'+CARDS[k][5].replace(/(fill|stroke)="(#\w{3,6})"/g,(m,p,h)=>{const q=kind(h);return p=='fill'?`fill="${q=='k'?INK:q=='r'?RED:'#fff8e6'}"`:`stroke="${q=='r'||/^#ff[de]/.test(h)?RED:INK}"`})+'</g>'}
const FUSE={madrail:['rail','pong'],carpet:['sap','twice'],hole:['wide','mag'],engine:['batt','wind'],client:['tip','rush'],king:['dup','ric']};
// что даёт каждый уровень парной карты
const LV=3,LVT={rail:n=>`Отскок от борта даёт +${15+15*n} очков вместо +15.`,pong:n=>`Каждый ${[4,3,2][n-1]}-й отскок за удар даёт +1 к множителю.`,dup:n=>`Трюк «Дуплет» даёт ×${3+3*n} вместо ×3.`,ric:n=>`Трюк «От борта» даёт ×${3+4*n} вместо ×3.`,sap:n=>`Взрыв бомбы даёт +${50+150*n} очков вместо +50 и бьёт дальше.`,twice:n=>`Каждая бомба взрывается ${['дважды','трижды','четыре раза'][n-1]} за удар.`,wide:n=>['Все лузы становятся шире.','Все лузы становятся ещё шире.','Лузы широченные.'][n-1],mag:n=>`Лузы ${['','сильнее ','очень сильно '][n-1]}притягивают катящиеся рядом шары, но не биток.`,batt:n=>`Забитый шар даёт +${14+12*n} энергии вместо +14.`,wind:n=>`${['Один раз','Дважды','Трижды'][n-1]} за удар: энергия кончилась — получаешь ещё 20.`,tip:n=>`Заказ даёт ×${5+3*n} вместо ×5.`,rush:n=>`${['Первый заказ даёт','Первые 2 заказа дают','Первые 3 заказа дают по'][n-1]} +3 к начальному множителю до конца стола.`,
 // карты без пары, но их можно взять несколько: пишем общий бонус
 deep:n=>`Каждый шар в лузе даёт ещё +${60*n} очков.`,clean:n=>`Трюк «Чисто» даёт ×${2+2*n} вместо ×2.`,team:n=>`Трюк «Передача» даёт ×${3+6*n} вместо ×3.`,show:n=>`Каждый трюк и заказ дают ещё +${50*n} очков.`,start:n=>`Первый удар за столом: энергии ${n>1?'втрое':'вдвое'} больше и +${3*n} к множителю.`,dare:n=>`Каждый рискованный удар подряд прибавляет ещё +${n} к множителю.`,crowd:n=>`На стол добавляются ${5*n} обычных шаров.`,box:n=>n>1?`На стол добавлены ${n} бомбы и ${n} магнита.`:'На стол добавляются бомба и магнит.',spirit:n=>`+${2*n} призрака на стол, пролёт даёт +${30+20*n} очков вместо +30.`};
const PAIR={};for(const k in FUSE){const[a,b]=FUSE[k];PAIR[a]=[b,k];PAIR[b]=[a,k]}
const RAR=['Обычная','Редкая','Легендарная','Суперкарта'];
const has=k=>S.cards[k]||S.fused[k]||0,cardN=()=>Object.keys({...S.cards,...S.fused}).reduce((a,k)=>a+(FUSE[k]?0:has(k)),0);
const cimg=k=>`<svg viewBox="0 0 48 48" aria-hidden="true">${CARDS[k][5]}</svg>`;
const pips=(n,m)=>`<i class="pips">${Array.from({length:m},(_,i)=>`<u class="${i<n?'on':''}"></u>`).join('')}</i>`;
const perk=(k,tag='div',extra='')=>{const c=CARDS[k],n=has(k),up=tag=='button',l=Math.min(c[3],up?n+1:Math.max(1,n)),lab=FUSE[k]?RAR[3]:PAIR[k]?`${pips(up?l:n,LV)}${up&&!n?'Новая карта':`Уровень ${up?`${n} → ${l}`:n||'—'}`}`:`${RAR[c[2]]}${n?` · есть ${n} из ${c[3]}`:c[3]>1?` · до ${c[3]} шт.`:''}`;return`<${tag} class="perk r${c[2]}" ${extra}><span class="art" data-r="${c[2]}">${cimg(k)}</span><span class="tx"><strong>${c[0]}</strong><small>${lab}</small><span>${LVT[k]?LVT[k](l):c[1]}</span>${pairHint(k,up?1:0)}</span></${tag}>`};
const SUP=3,supers=()=>Object.keys(FUSE).filter(k=>S.cards[k]).length,full=()=>supers()>=SUP;
function pairHint(k,add=0){const q=x=>'«'+CARDS[x][0]+'»';if(FUSE[k])return`<em>${q(FUSE[k][0])} + ${q(FUSE[k][1])}, обе 3-го уровня</em>`;if(!PAIR[k]||has(PAIR[k][1]))return'';const[o,z]=PAIR[k];if(full())return has(o)?`<em>Не сольётся: суперкарт уже ${SUP}</em>`:'';
 if(has(o)>=LV&&has(k)+add>=LV)return`<em class="hot">Сольётся с ${q(o)} в ${q(z)}!</em>`;return has(o)?`<em class="hot">Пара к ${q(o)} (${has(o)} ур.). Нужны обе 3-го</em>`:`<em>Прокачай до 3 вместе с ${q(o)} — получишь ${q(z)}</em>`}
function deal(rare){S.upg=0;const N=S.kit=='trade'?2:3,w=[60,30,10];// начатые пары выпадают чаще: иначе прокачать обе половины за вечер почти невозможно
 const out=[],want=full()?[]:Object.keys(PAIR).filter(k=>!S.fused[k]&&has(k)<LV&&(has(k)||has(PAIR[k][0])));
 if(rare)want.splice(0,99,...want.filter(k=>CARDS[k][2]));if(want.length&&Math.random()<.8)out.push(pick(want));
 const pool=Object.keys(CARDS).filter(k=>!FUSE[k]&&!S.fused[k]&&!out.includes(k)&&has(k)<CARDS[k][3]);
 if(rare){const g=pool.filter(k=>CARDS[k][2]);if(g.length+out.length>=N)pool.splice(0,99,...g)}
 while(out.length<N&&pool.length){let x=Math.random()*pool.reduce((s,k)=>s+w[CARDS[k][2]]/[13,12,3][CARDS[k][2]],0),i=0;for(;i<pool.length-1;i++){x-=w[CARDS[pool[i]][2]]/[13,12,3][CARDS[pool[i]][2]];if(x<0)break}out.push(pool.splice(i,1)[0])}
 S.pick=out}
function gain(k){if(FUSE[k])for(const c of FUSE[k]){S.fused[c]=S.cards[c];delete S.cards[c]}S.cards[k]=has(k)+1;if(FUSE[k]){inc('f:'+k);stat('fuses',Object.keys(FUSE).filter(q=>P.st['f:'+q]).length)}const add=(...a)=>S.deck.push(...a);if(k=='crowd')add('plain','plain','plain','plain','plain');if(k=='carpet')add('bomb','bomb');if(k=='box')add('bomb','magnet');if(k=='spirit')add('ghost','ghost');stat('cards',cardN())}
function cards(){keepRun();show(`<div class="row"><h2>Выбери карту</h2><b>${cardN()+1}-я</b></div>${S.msg?`<p>${S.msg}</p>`:''}<div class="perks deal">${S.pick.map(k=>perk(k,'button',`data-c="${k}"`)).join('')}</div><p class="sm">Карта действует до конца вечера.</p><button class="alt" id="nc">Взять 4 жетона вместо карты</button>`);
 const next=()=>{S.phase='shop';S.pick=null;goals();roll();hub()};
 for(const b of $('card').querySelectorAll('[data-c]'))b.onclick=()=>{wake();const z=take1(b.dataset.c);play('card',{g:.7});z?fusion(z,next):next()};
 $('nc').onclick=()=>{S.money+=4;next()}}
function fusion(k,next){S.phase='shop';S.pick=null;if(next)roll();keepRun();const[a,b]=FUSE[k],art=(q,c)=>`<span class="art ${c}" data-r="${CARDS[q][2]}">${cimg(q)}</span>`;
 show(`<h2 class="ctr">Слияние!</h2><p class="ctr sm">${full()?`Это последняя суперкарта за вечер: ${SUP} из ${SUP}`:`Суперкарта ${supers()} из ${SUP} за вечер`}</p><div class="fuse">${RAYS}${art(a,'fa')}${art(b,'fb')}<i class="fl"></i>${art(k,'fz')}</div><div class="ctr fd"><strong>${CARDS[k][0]}</strong><p>${CARDS[k][1]}</p>${P.st['f:'+k]==1?`<p class="new">${P.st.fuses>=6?'Стена славы собрана! Хозяин подполья ждёт тебя после шестого стола.':`Новый портрет на стене славы: ${P.st.fuses} из 6`}</p>`:''}</div><button id="fk">Беру!</button>`);
 play('trick',{g:.6,i:4});play('boom',{g:.7,d:calm?0:.62});play('total',{g:.6,i:2,d:calm?.1:.8});$('fk').onclick=()=>{goals();hub()}}
// взял карту: если это вторая половина пары, пара сразу сливается
function take1(k){gain(k);const p=PAIR[k],z=FUSE[k]?k:!full()&&p&&!has(p[1])&&has(k)>=LV&&has(p[0])>=LV?p[1]:null;if(z&&z!=k)gain(z);return z}
// прокачка за жетоны: один уровень за визит к чёрному ходу
const upCost=k=>3+2*has(k),upList=()=>Object.keys(S.cards).filter(k=>!FUSE[k]&&has(k)<CARDS[k][3]);
function upgrade(k){if(S.upg||!upList().includes(k)||S.money<upCost(k))return false;S.money-=upCost(k);S.upg=1;return take1(k)||true}
// значок купленного: наведи мышь или тапни, и всплывёт карточка с бонусом (tipOf)
const chipA=(k,nm)=>`data-tip="${k}" role="button" tabindex="0" aria-label="${nm}"`;
const mine=()=>{const kt=S.kit!='wood',k=Object.keys(S.cards),m=Object.keys(MOD).filter(q=>S.mods[q]),row=(t,h)=>`<div><p class="sm">${t}</p><div class="minis">${h}</div></div>`,n=q=>q>1?`<b>${q}</b>`:'';
 return(kt?`<div class="minis"><span class="art" ${chipA('kit:'+S.kit,'Кий «'+KITS[S.kit].n+'»')}>${vs(KITS[S.kit].i)}</span><span class="kn">Кий «${KITS[S.kit].n}»</span></div>`:'')+(k.length?row('Твои карты',k.map(q=>`<span class="art" data-r="${CARDS[q][2]}" ${chipA(q,CARDS[q][0])}>${cimg(q)}${n(has(q))}</span>`).join('')):'')+(m.length?row('Улучшения стола',m.map(q=>`<span class="art" ${chipA(q,MOD[q][0])}>${can(q)}${n(S.mods[q])}</span>`).join('')):'')};
const MT={spring:n=>n>1?`Бортов-батутов: ${n}. Бьют сильнее и дают +1 к множителю за отскок.`:MOD.spring[1],cannon:n=>(n>1?`Луз-пушек: ${n}. Стреляют`:'Одна луза стреляет')+' шаром обратно, до двух раз за удар. Даже битком!',energy:n=>`+${10*n} энергии на старте каждого удара.`,cue:n=>`+${n} к начальному множителю каждого удара.`};
const tipOf=k=>k.startsWith('kit:')?`<div class="perk"><span class="art">${vs(KITS[k.slice(4)].i)}</span><span class="tx"><strong>${KITS[k.slice(4)].n}</strong><small>кий на вечер</small>${kitT(k.slice(4))}</span></div>`:CARDS[k]?perk(k):`<div class="perk"><span class="art">${can(k)}</span><span class="tx"><strong>${item(k)[0]}</strong><small>${MOD[k]?`есть ${S.mods[k]} из ${MOD[k][3]}`:`в колоде: ${S.deck.filter(q=>q==k).length}`}</small><span>${MT[k]?MT[k](S.mods[k]):item(k)[1]}</span></span></div>`;
let tipEl=null,tipY=0;
function tipOff(){if(!tipEl)return;tipEl.classList.remove('sel');tipEl=null;$('tip').hidden=true}
function tipOn(e){if(e==tipEl)return;tipOff();tipEl=e;e.classList.add('sel');const t=$('tip');t.innerHTML=tipOf(e.dataset.tip);t.hidden=false;for(const c of t.querySelectorAll('canvas'))icon(c,c.dataset.k);
 const a=e.getBoundingClientRect(),w=t.offsetWidth,h=t.offsetHeight,x=Math.max(8,Math.min(innerWidth-w-8,a.left+a.width/2-w/2)),up=a.top-h-10>=8;tipY=a.top;t.style.left=x+'px';t.style.top=(up?a.top-h-10:Math.min(innerHeight-h-8,a.bottom+10))+'px'}

/* ---------- расстановки ---------- */
const spiral=(x,y,n,g=24)=>{const o=[[x,y]];for(let q=1;o.length<n;q++)for(let i=0;i<6*q&&o.length<n;i++){const t=i/(6*q)*6.283;o.push([x+Math.cos(t)*g*q,y+Math.sin(t)*g*q])}return o.slice(0,n)};
const arc=(x,y,r,n,t0=0)=>Array.from({length:n},(_,i)=>[x+Math.cos(t0+i/n*6.283)*r,y+Math.sin(t0+i/n*6.283)*r]);
const LAYS={
pock:['Шары у луз',n=>{const o=[],P0=[[32,32,1,1],[W-32,32,-1,1],[28,H/2,1,-.5],[W-28,H/2,-1,-.5],[32,H-32,1,-1],[W-32,H-32,-1,-1]].sort(()=>Math.random()-.5);for(let q=0;o.length<n;q++)for(const[x,y,a,b]of P0){if(o.length>=n)break;const e=q*30;o.push([x+a*(e+rnd(0,14)),y+b*(e+rnd(0,14))])}return o}],
chain:['Цепочка',n=>{const o=[],f=pick([-1,1]),h=rnd(30,70);for(let i=0;i<n;i++){const row=i/11|0,t=(i%11)/(Math.min(n,11)-1||1);o.push([W/2+f*(t-.5)*290,150+row*46+Math.sin(t*6.283)*h])}return o}],
bomb:['Вокруг бомбы',n=>{const o=[[W/2,190]],t=rnd(0,1);o.push(...arc(W/2,190,62,Math.min(6,n-1),t));if(n>7)o.push(...arc(W/2,190,108,Math.min(9,n-7),t));while(o.length<n)o.push([rnd(40,W-40),rnd(330,360)]);return o}],
piles:['Две кучки',n=>{const f=pick([0,1]),k=n>>1;return[...spiral(f?95:265,120,n-k,38),...spiral(f?265:95,255,k,38)]}],
stairs:['Лесенка',n=>{const f=pick([-1,1]);return Array.from({length:n},(_,i)=>{const r=i/8|0,q=i%8;return[W/2+f*(-125+q*36+r*14),(n>16?50:80)+q*34-r*40+(r?0:rnd(-4,4))]})}],
wall:['Стена с дырой',n=>{const g=[1,2,3,4,5,6,7,8].sort(()=>Math.random()-.5)[0],o=[];for(let r=0;o.length<n;r++)for(let i=0;i<10&&o.length<n;i++)if(i!=g&&i!=(g+1)%10)o.push([36+i*32,235-r*44]);return o}],
ring:['Подкова',n=>{const k=Math.min(n,13),f=rnd(-.12,.12),o=Array.from({length:k},(_,i)=>{const t=2.36+f+i/(k-1||1)*4.71;return[W/2+Math.cos(t)*112,195+Math.sin(t)*112]});if(n>k)o.push(...spiral(W/2,195,n-k));return o}],
romb:['Ромб',n=>{const m=Math.ceil(Math.sqrt(n)),g=m<4?56:m<5?42:34,o=[];for(let i=0;i<m;i++)for(let j=0;j<m;j++)o.push([W/2+(i-j)*g*.76,195+(i+j-m+1)*g*.76]);o.sort((a,b)=>Math.hypot(a[0]-W/2,a[1]-195)-Math.hypot(b[0]-W/2,b[1]-195));if(n==7)return o.filter((_,i)=>i!=1&&i!=4);return o.slice(m*m-n)}],
cross:['Крест',n=>{const o=[[W/2,195]],t=pick([0,.785]);for(let q=1;o.length<n&&q<4;q++)for(let i=0;i<4&&o.length<n;i++)o.push([W/2+Math.cos(t+i*1.571)*44*q,195+Math.sin(t+i*1.571)*44*q]);for(let i=0;o.length<n;i++)o.push([W/2+Math.cos(t+.785+i*1.571)*(62+(i>>2)*36),195+Math.sin(t+.785+i*1.571)*(62+(i>>2)*36)]);return o}],
snail:['Улитка',n=>{const o=[];let t=rnd(0,6.28),q=n<10?34:24;for(let i=0;i<n;i++){o.push([W/2+Math.cos(t)*q,190+Math.sin(t)*q]);t+=(n<10?46:33)/q;q+=(n<10?46:33)/q*(n<10?13:7)}return o}],
rain:['Россыпь',n=>{const o=[];for(let i=0;o.length<n&&i<4000;i++){const x=rnd(36,W-36),y=rnd(36,H-190),m=i<2000?52:30;if(o.every(q=>Math.hypot(q[0]-x,q[1]-y)>m))o.push([x,y])}return o}],
pyr:['Пирамида',n=>{const o=[];for(let r=0;o.length<n;r++)for(let q=0;q<=r&&o.length<n;q++)o.push([W/2+(q-r/2)*(R*2+1.5),Math.max(30,175-r*(R*1.75+1.5))]);return o}]};
function rack(){order=order2=null;const c=cue();
 const names=Object.keys(LAYS).filter(k=>k!=S.lay&&!(S.fst&&k=='pyr')&&(k!='bomb'||S.deck.includes('bomb')));
 for(let t=0;t<12;t++){S.lay=pick(names);const d=[...S.deck].sort(()=>Math.random()-.5);if(S.lay=='bomb'){d.splice(d.indexOf('bomb'),1);d.unshift('bomb')}
  balls=c?[c]:[];const fix=S.lay=='pock'||S.lay=='pyr',mir=pick([1,-1]),sx=fix?0:rnd(-18,18),sy=fix?0:14+rnd(-26,20),j=S.lay=='pyr'?0:2.5,q0=rnd(0,7)|0;LAYS[S.lay][1](d.length).forEach(([x,y],i)=>balls.push(mk(d[i],W/2+(x-W/2)*mir+sx+rnd(-j,j),y+sy+rnd(-j,j),{c:COL[(i+q0)%7]})));for(let k=0;k<40;k++)separate();
  brk=S.lay=='pyr';if(brk||!c||plays().length>0)break}
 S.fst=false;lastLay=S.lay;store.set('luza.lay',lastLay)}

/* ---------- звук: наборы лежат в sounds/*.mp3, по одной дорожке на набор ---------- */
let ac=null,bus=null,mute=store.get('luza.mute')=='1',vol=Math.max(0,Math.min(1,+(store.get('luza.vol')??.8)||0)),voices=0,slo=false;
const semi=n=>Math.pow(2,n/12);
// карта дорожки: звук → [начало, длина, громкость]; начало считается от щелчка-метки, потому что браузеры по-разному сдвигают mp3
const PACKS={
print:{n:'Типография',d:'Шары живые, а вокруг печатный станок, штамп, бумага и контрабас.',f:.6,m:{"hit":[[0.1205,0.249,0.387],[0.4196,0.2446,0.352],[0.7142,0.2296,0.391],[0.9938,0.2355,0.389],[1.2793,0.2563,0.635],[1.5856,0.2598,0.625],[1.8954,0.2211,0.663],[2.1665,0.223,0.665],[2.4395,0.2447,0.945],[2.7342,0.2575,0.976],[3.0417,0.224,0.937],[3.3157,0.2853,0.966],[3.651,0.2881,1.296],[3.9891,0.224,1.233],[4.2631,0.2446,1.287],[4.5577,0.2772,1.287]],"rail":[[4.8849,0.2642,0.484],[5.1991,0.2682,0.499],[5.5173,0.2478,0.66],[5.8151,0.247,0.878],[6.1121,0.2765,0.848],[6.4385,0.2638,0.856]],"pocket":[[6.7524,0.4982,1.284],[7.3005,0.5004,1.284],[7.8509,0.4905,1.284]],"cue":[[8.3915,0.2542,0.825]],"boom":[[8.6956,0.9264,1.29]],"trick":[[9.672,1.0106,0.998],[10.7326,1.0079,1.059],[11.7905,1.1275,1.208],[12.968,1.1266,1.349],[14.1446,1.2037,1.519]],"total":[[15.3983,1.0951,1.136],[16.5434,1.2082,1.264],[17.8016,1.3938,1.634],[19.2454,1.5933,1.939]],"chips":[[20.8888,0.4521,0.711],[21.3908,0.4363,0.667],[21.8772,0.4621,0.761]],"card":[[22.3893,0.3552,1.53],[22.7944,0.3582,1.35]],"bad":[[23.2026,0.6592,1.07],[23.9118,0.6716,1.012]],"pop":[[24.6334,0.2212,1.535],[24.9046,0.2291,1.451]],"whoosh":[[25.1836,0.4826,0.968]],"wind":[[25.7162,1.0666,0.997]],"fire":[[26.8329,2.4,1.012]],"press":[[29.2829,0.2208,1.079],[29.5537,0.2494,1.521]],"strike":[[29.8531,0.887,0.971]]}},
live:{n:'Настоящий бильярд',d:'Живые записи стука шаров, только сочнее. Трюки — быстрая дробь, финал — разбой.',m:{"hit":[[0.1205,0.2208,0.35],[0.3913,0.2084,0.387],[0.6497,0.1872,0.391],[0.8869,0.1952,0.39],[1.1321,0.2189,0.625],[1.401,0.1714,0.672],[1.6225,0.1855,0.643],[1.858,0.1714,0.672],[2.0793,0.2254,0.896],[2.3547,0.186,0.941],[2.5907,0.2112,0.975],[2.8519,0.1907,0.955],[3.0926,0.1954,1.223],[3.338,0.1753,1.268],[3.5633,0.2338,1.211],[3.8471,0.2039,1.23]],"rail":[[4.101,0.2427,0.626],[4.3937,0.2345,0.665],[4.6782,0.2418,0.475],[4.97,0.252,1.023],[5.2719,0.2416,0.837],[5.5635,0.2428,1.101]],"pocket":[[5.8563,0.4597,1.29],[6.366,0.4634,1.29],[6.8794,0.46,1.29]],"cue":[[7.3893,0.2309,0.85]],"boom":[[7.6702,1.3527,1.872]],"trick":[[9.0729,0.333,2.084],[9.4559,0.3997,2.076],[9.9056,0.4649,2.223],[10.4205,0.534,2.02],[11.0045,0.5763,2.097]],"total":[[11.6308,0.7911,1.464],[12.4719,0.9015,1.551],[13.4233,0.9924,2.211],[14.4658,1.1033,2.129]],"chips":[[15.6191,0.3632,1.036]],"card":[[16.0322,0.3091,0.93]],"bad":[[16.3914,0.7185,1.929]],"pop":[[17.1598,0.2113,0.971]],"whoosh":[[17.4212,0.4116,1.1]],"wind":[[17.8827,1.0051,1.412]],"fire":[[18.9379,2.4,0.806]]}},
balls:{n:'Шары и дерево',d:'Стук бильярдных шаров с деревянным призвуком. Трюки и финал — деревянная дробь.',m:{"hit":[[0.1205,0.2065,0.58],[0.377,0.1994,0.606],[0.6264,0.201,0.679],[0.8775,0.21,0.569],[1.1375,0.2035,1.395],[1.391,0.2136,0.962],[1.6546,0.204,1.167],[1.9085,0.2034,0.988],[2.1619,0.1964,1.647],[2.4083,0.2085,1.329],[2.6668,0.2005,1.516],[2.9173,0.2268,1.065],[3.1942,0.2022,1.892],[3.4464,0.2027,2.133],[3.6991,0.2093,1.885],[3.9584,0.2021,1.704]],"rail":[[4.2105,0.2244,0.692],[4.4849,0.2103,0.993],[4.7452,0.2138,0.732],[5.009,0.2114,1.444],[5.2704,0.2265,1.206],[5.5469,0.2074,1.36]],"pocket":[[5.8043,0.4666,1.586],[6.3209,0.4426,1.406],[6.8135,0.4638,1.348]],"cue":[[7.3273,0.2169,1.841]],"boom":[[7.5941,1.3367,2.175]],"trick":[[8.9809,0.3386,2.317],[9.3695,0.4119,2.203],[9.8314,0.4421,1.932],[10.3235,0.5107,2.049],[10.8842,0.5616,2.234]],"total":[[11.4958,0.8451,2.227],[12.3909,0.9329,2.857],[13.3739,1.0372,2.626],[14.4611,1.1458,3.308]],"chips":[[15.6568,0.4063,1.781]],"card":[[16.1131,0.2495,1.36]],"bad":[[16.4127,0.4988,1.931]],"pop":[[16.9615,0.2015,1.872]],"whoosh":[[17.2129,0.4085,1.057]],"wind":[[17.6714,1.0331,1.268]],"fire":[[18.7545,2.4,0.91]]}},
toon:{n:'Мультяшный',d:'«Пок», «бульк», пружинистые борта и немного дерева.',m:{"hit":[[0.1205,0.2076,0.503],[0.3782,0.2006,0.658],[0.6288,0.2075,0.628],[0.8862,0.1785,0.727],[1.1148,0.1861,1.08],[1.3509,0.1651,1.299],[1.566,0.1939,1.005],[1.8099,0.1865,1.324],[2.0464,0.2076,1.684],[2.304,0.1683,1.706],[2.5223,0.1662,1.73],[2.7385,0.182,1.387],[2.9705,0.1808,1.963],[3.2013,0.1866,2.166],[3.4379,0.1819,2.006],[3.6698,0.1986,2.023]],"rail":[[3.9185,0.26,0.827],[4.2285,0.26,0.929],[4.5385,0.26,0.87],[4.8485,0.26,1.651],[5.1585,0.26,1.536],[5.4685,0.26,1.573]],"pocket":[[5.7785,0.4538,0.965],[6.2822,0.4464,1.09],[6.7786,0.4433,1.065]],"cue":[[7.272,0.215,1.966]],"boom":[[7.5369,1.3825,1.814]],"trick":[[8.9694,0.355,1.747],[9.3744,0.4151,2.299],[9.8395,0.4942,1.887],[10.3837,0.5624,1.823],[10.9961,0.6392,1.582]],"total":[[11.6853,0.8009,2.776],[12.5362,0.9512,1.877],[13.5374,1.0347,1.873],[14.6222,1.1669,3.01]],"chips":[[15.8391,0.3498,1.201]],"card":[[16.2389,0.2673,1.18]],"bad":[[16.5562,0.4556,1.499]],"pop":[[17.0617,0.2247,0.88]],"whoosh":[[17.3365,0.4001,1.094]],"wind":[[17.7866,1.0016,1.451]],"fire":[[18.8382,2.4,0.708]]}}};
let pack=PACKS[store.get('luza.pack')]?store.get('luza.pack'):'print';
const raw={},bank={};
const load=k=>raw[k]||(raw[k]=fetch(`sounds/${k}.mp3?v=${window.VER||0}`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(()=>{raw[k]=null;return null}));
async function ready(k){if(bank[k]||!ac)return bank[k];const a=await load(k);if(!a||bank[k])return bank[k];const b=await new Promise((ok,no)=>{const q=ac.decodeAudioData(a.slice(0),ok,no);if(q&&q.catch)q.catch(no)}).catch(()=>null);if(!b)return null;
 const d=b.getChannelData(0);let i=0;while(i<b.sampleRate*.2&&Math.abs(d[i])<.35)i++;return bank[k]={b,t0:i/b.sampleRate}}
function setBus(){const c=ac.createDynamicsCompressor();c.threshold.value=-12;c.ratio.value=4;c.attack.value=.003;c.release.value=.12;bus={out:ac.createGain()};bus.out.gain.value=vol*GAIN;bus.out.connect(c);const m=bus.m=ac.createDynamicsCompressor(),t=ac.createGain();m.threshold.value=-5;m.knee.value=4;m.ratio.value=20;m.attack.value=.002;m.release.value=.09;t.gain.value=.78;c.connect(m);m.connect(t);t.connect(ac.destination)}
const GAIN=1,setVol=()=>{if(bus)bus.out.gain.value=vol*GAIN};
function wake(){try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();setBus();ready(pack)}if(ac.state!='running'&&!document.hidden)ac.resume();musLoad()}catch(e){}}
function play(name,{g=1,r=1,d=0,x=W/2,i=-1,loop=false}={}){if(!loop&&window.onSfx)window.onSfx(name,g);const K=bank[pack];if(mute||!ac||!K||!loop&&voices>30)return null;if(mu5){const a={boom:.5,total:.45,bad:.35,chips:.7}[name];if(a&&g>.4)musDuck(a,d)}try{const L=PACKS[pack].m[name],q=i<0?pick(L):L[Math.min(i,L.length-1)],s=ac.createBufferSource(),v=ac.createGain();
 s.buffer=K.b;s.playbackRate.value=r*(slo?.85:1);v.gain.value=g*(loop?1:q[2]);s.connect(v);let o=v;if(ac.createStereoPanner){o=ac.createStereoPanner();o.pan.value=Math.max(-.6,Math.min(.6,(x-W/2)/W*1.1));v.connect(o)}o.connect(bus.out);
 const t=K.t0+q[0];if(loop){s.loop=true;s.loopStart=t;s.loopEnd=t+q[1];s.start(ac.currentTime+d,t)}else{s.start(ac.currentTime+d,t,q[1]);voices++;s.onended=()=>voices=Math.max(0,voices-1)}return{s,v}}catch(e){return null}}
let lastH=0,lastR=0;
// четыре силы удара по четыре варианта, громкость между ними плавная; длинная реакция понемногу поднимает тон
const loud=v=>.1+.9*Math.pow(v,.9);
function sHit(v,x,d=0,i=events){const t=ac?ac.currentTime+d:0;if(!d&&t-lastH<.017)return;lastH=t;const q=Math.min(1,v/800),l=Math.max(0,Math.min(3,Math.round(q*4)-1));play('hit',{g:.62*loud(q)/loud((l+1)/4),r:(1+Math.min(i,30)*.005)*rnd(.97,1.03),x,d,i:l*4+(Math.random()*4|0)})}
function sRail(v,x,sp,d=0){const t=ac?ac.currentTime+d:0;if(!d&&t-lastR<.022)return;lastR=t;const q=Math.min(1,v/850),l=q>.6?1:0;play('rail',{g:.55*(.2+.8*q)/(l?.92:.52),r:rnd(.96,1.04),x,d,i:l*3+(Math.random()*3|0)});if(sp)play('pop',{g:.3,r:.8+q*.4,x,d})}
const sTrick=(i,d=0)=>play('trick',{g:.55,i,d});
const sTotal=(v,d=0)=>play('total',{g:.6,i:v<1e3?0:v<2e4?1:v<5e5?2:3,d});
/* ---------- музыка: пять слоёв одной пьесы играют вместе, слышно те, что нужны сейчас ---------- */
const MUS={bpm:92,len:83.478254,t:[0.22054,84.1188,168.01705,251.91531,335.81356]};let musV=Math.max(0,Math.min(1,+(store.get('luza.mus')??.65)||0)),mu5=null,muT=0,muLoad=0,muHold=0,muBrass=0,muKey='';
// 26 кГц вместо 48 — вдвое меньше памяти телефона
async function musLoad(){if(muLoad||!ac||!musV)return;muLoad=1;try{const a=await(await fetch('sounds/jazz.mp3?v='+(window.VER||0))).arrayBuffer(),O=window.OfflineAudioContext||window.webkitOfflineAudioContext;let q=ac;try{q=new O(1,1,26000)}catch(e){}
 const b=await new Promise((ok,no)=>{const z=q.decodeAudioData(a,ok,no);if(z&&z.catch)z.catch(no)}),d=b.getChannelData(0);let i=0;while(i<b.sampleRate*.2&&Math.abs(d[i])<.35)i++;const t0=i/b.sampleRate;
 const vol=ac.createGain(),duck=ac.createGain(),lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=16000;lp.Q.value=.3;vol.gain.value=musV;duck.connect(lp);lp.connect(vol);vol.connect(bus.m);muT=ac.currentTime+.12;
 mu5={vol,duck,lp,g:MUS.t.map((t,k)=>{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=true;s.loopStart=t0+t;s.loopEnd=t0+t+MUS.len;g.gain.value=0;s.connect(g);let o=g;if(ac.createStereoPanner){o=ac.createStereoPanner();o.pan.value=[0,.16,-.24,.12,.04][k];g.connect(o)}o.connect(duck);s.start(muT,t0+t);return g})};muKey=''}catch(e){console.warn('музыка',e);setTimeout(()=>{muLoad=0},15000)}}
const beat=()=>(ac.currentTime-muT)*MUS.bpm/60,musOn=()=>!!mu5&&musV>0&&ac.state=='running';
// контрабас, щётки, рояль с гитарой, тромбон с трубой, биг-бэнд. Пока целишься, мелодия слышна издалека. В окнах музыка играет как за стеной
function musStep(){if(!mu5)return;const home=S.phase=='menu',win=!$('ov').hidden,roll=S.phase=='roll'&&!win,l=roll?fireLv(mult):0,big=roll&&chips*mult+S.pot+S.score>=foe().t&&chips>0,t=ac.currentTime;
 // мелодия вышла вперёд — доиграет хотя бы до конца такта, чтобы не обрывать фразу
 if(l>1||big){const b=beat(),e=muT+(Math.ceil((b+2)/4)*4)*60/MUS.bpm;muHold=Math.max(muHold,e);if(big)muBrass=Math.max(muBrass,e)}const sing=t<muHold&&!win,brass=t<muBrass&&!win;
 const w=home?[.95,.9,.9,.9,0]:win?[.9,.6,.8,.35,0]:roll?[1,1,l?.95:.6,sing?1:0,brass?1:0]:[1,sing?.85:.45,sing?.85:.6,sing?.85:.3,brass?.8:0],key=w.join()+win+home;if(key==muKey)return;muKey=key;
 mu5.g.forEach((g,i)=>{const up=w[i]>g.gain.value;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(w[i],t,up?(roll?.05:.35):i>2?.22:.4)});mu5.lp.frequency.setTargetAtTime(win&&!home?850:16000,t,.18)}
function musDuck(a,d=0){if(!mu5)return;const t=ac.currentTime+d,g=mu5.duck.gain;g.cancelScheduledValues(t);g.setTargetAtTime(a,t,.012);g.setTargetAtTime(1,t+.16,.22)}
// свернули игру — тишина
window.hush=b=>{if(ac)b?ac.suspend():ac.resume()};document.addEventListener('visibilitychange',()=>hush(document.hidden));
for(const e of['pointerup','click','keydown'])addEventListener(e,()=>wake(),{capture:true,passive:true});
async function demo(){const k=pack;await ready(k);if(pack!=k||!bank[k])return;play('cue',{g:.7});sHit(800,150,.25,0);sHit(420,210,.34,1);sHit(560,120,.42,2);sRail(700,40,0,.56);sHit(300,240,.66,3);sHit(640,200,.8,4);sRail(420,320,0,.92);play('pocket',{g:.8,x:330,d:1.15});sTrick(1,1.75);if(PACKS[k].m.press){play('strike',{g:.45,d:2.5});for(let i=0,t=2.75;i<14;i++,t+=1/(4.4+i*.45))play('press',{g:.36,i:i%2,d:t});play('boom',{g:.8,d:3.55});sTotal(3e4,5.05);play('chips',{g:.75,d:6.6});return}sTotal(3e4,2.5)}
// треск огня под множителем
let fireS=null;function sFire(l){if(l>1&&!mute&&ac&&!fireS)fireS=play('fire',{g:0,loop:true});if(fireS){fireS.v.gain.setTargetAtTime(mute?0:l>1?(.05+.045*Math.min(4,l))*(PACKS[pack].f||1):0,ac.currentTime,.15);if(l<=1&&fireS.v.gain.value<.004){try{fireS.s.stop()}catch(e){}fireS=null}}}

/* ---------- физика ---------- */
// мелкие цифры (стуки, отскоки, взрывы) почти не растут, соседние складываются в одну, и на столе их не больше девяти.
// крупно пишется только важное: шар в лузе, трюк, итог удара
function pop(x,y,t,c,s){const big=s>=20,kind=big?'big':t[0]=='×'?'mul':'add',same=fx.filter(p=>p.kind==kind),v=kind=='add'?+t.slice(1):0;
 if(!big){const q=same.find(p=>p.c==c&&p.n<15&&p.l>.3&&Math.hypot(p.x-x,p.y-y)<(kind=='mul'?110:62));if(q){q.n++;q.v+=v;q.t=v?'+'+fmt(q.v):t;q.l=Math.max(q.l,.75);q.s=Math.min(20,q.s+.35);return}}
 if(big){const q=same.find(p=>p.c==c&&Math.hypot(p.x-x,p.y-y)<44);if(q)same.splice(same.indexOf(q),1),fx.splice(fx.indexOf(q),1)}
 if(same.length>=(big?6:kind=='mul'?3:6))fx.splice(fx.indexOf(same[0]),1);
 fx.push({x,y,t,c,kind,v,n:1,s:big?Math.min(44,s+Math.min(6,events*.05)):s,l:1})}
// волны от взрывов тоже не копятся
function wave(x,y,l){const q=fx.filter(p=>p.ring);if(q.length>4)fx.splice(fx.indexOf(q[0]),1);fx.push({ring:1,x,y,l})}
function burst(x,y,c,n){const k=P.on.boom,g=c?null:k=='hearts'?HEART:k=='coins'?COIN:null;for(let i=0;i<n&&sparks.length<220;i++){const a=rnd(0,7),v=rnd(40,260);sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,c:c||pick(BOOM[k]),g})}}
function spend(){events++;energy=Math.max(0,energy-1)}
function add(n,x,y){if(energy<=0)return;chips+=n;spend();pop(x,y,'+'+n,PAP,14)}
function blast(b,n,rad,big){chips+=n;pop(b.x,b.y,'+'+n,PAP,big?26:19);burst(b.x,b.y,OCH,big?30:14);wave(b.x,b.y,big?1:.8);shake=Math.min(14,shake+(big?9:4));if(big)stop=Math.max(stop,.07);play('boom',{g:big?.95:.45,x:b.x,r:big?rnd(.92,1.08):rnd(1.4,1.8)});
 for(const q of balls)if(q!=b){const dx=q.x-b.x,dy=q.y-b.y,d=Math.hypot(dx,dy)||1;if(d<rad){const f=(big?780:430)*(1-d/(rad*1.28))*(q.k=='cue'?(sits(q)?.12:.55):1);q.vx+=dx/d*f;q.vy+=dy/d*f;q.glow=1;if(has('carpet')&&q.k!='cue'&&q.k!='bomb'&&!q.lit){q.lit=true;q.fuse=rnd(.18,.45)}}}}
function kick(b,o,v){ // спецэффект задетого шара
 b.glow=1;
 if(energy<=0)return;
 if(b.k=='bomb'&&!b.used&&b.cd<=0&&v>90){const boom=50+150*has('sap'),far=1+.25*has('sap');b.booms=(b.booms||0)+1;b.used=b.booms>has('twice');b.cd=.3;inc('bombs');blast(b,boom,125*far,1)}
 if(b.k=='magnet'&&b.cd<=0){b.mag=.8;b.cd=1.6;play('wind',{g:.4,x:b.x,r:1.3})}
 if(b.k=='doll'&&b.lv>1&&b.cd<=0&&v>150&&balls.length<45)b.split=true;
}
const COOL={t:1.2,drag:4,m:12,p:1},sits=b=>b.k=='cue'&&(rollT>COOL.t||shotPots>=COOL.p&&rollT>.35);
function step(dt){
 rollT+=dt;if(!sat){const c=cue();if(c&&sits(c)){sat=true;if(Math.hypot(c.vx,c.vy)>60)burst(c.x,c.y,PAP,8)}}if(energy<=0&&winds<has('wind')&&rollT<16){winds++;energy=20;play('wind',{g:.5});pop(W/2,H*.3,'Второе дыхание',PAP,22)}
 if(has('engine')&&rollT-lastPot<4&&energy<12)energy=10;
 const dead=energy<=0||rollT>18+8*has('engine'),fr=(dead?1500:230)*Math.pow(.68,S.mods.oil),drag=Math.pow(dead?.05:.68,dt*Math.pow(.7,S.mods.oil)),f=foe();
 for(const b of balls){
  let v=Math.hypot(b.vx,b.vy);
  if(f.b=='tilt'&&v>25&&!dead&&!sits(b)){b.vx+=Math.cos(S.tilt)*170*(1+.7*f.lv)*dt;b.vy+=Math.sin(S.tilt)*170*(1+.7*f.lv)*dt;v=Math.hypot(b.vx,b.vy)}
  if(v>0){const n=Math.min(1500,Math.max(0,v-fr*dt)*drag)*(sits(b)?Math.exp(-COOL.drag*dt):1);b.vx*=n/v;b.vy*=n/v}
  b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=v*dt/b.r;b.cd-=dt;b.glow=Math.max(0,b.glow-dt*.55);
  if(has('mag')&&b.k!='cue'&&v>15)for(const p of POCK){const dx=p[0]-b.x,dy=p[1]-b.y,d=Math.hypot(dx,dy);if(d<p[2]+26){b.vx+=dx/d*(500+300*has('mag'))*dt;b.vy+=dy/d*(500+300*has('mag'))*dt}}
  if(b.fuse>0){b.fuse-=dt;if(Math.random()<.12)burst(b.x,b.y,OCH,1);if(b.fuse<=0&&energy>0){energy+=2;blast(b,60,95,0)}}
  if(S.hole>=0&&b.k!='cue'&&v>10){const p=POCK[S.hole],dx=p[0]-b.x,dy=p[1]-b.y,d=Math.hypot(dx,dy);if(d<165){const f=1500*(1.05-d/165)*dt;b.vx+=dx/d*f;b.vy+=dy/d*f}}
  if(b.mag>0){b.mag-=dt;for(const q of balls)if(q!=b&&!sits(q)){const dx=b.x-q.x,dy=b.y-q.y,d=Math.hypot(dx,dy);if(d<190&&d>b.r+q.r+2){q.vx+=dx/d*1500*dt;q.vy+=dy/d*1500*dt}}}
 }
 // борта и лузы
 near=false;
 for(const b of [...balls]){
  let mouth=false,inn=-1;
  for(let i=0;i<6;i++){const p=POCK[i],d=Math.hypot(b.x-p[0],b.y-p[1]);if(d<p[2]+3)mouth=true;if(d<p[2]-3)inn=i;if(d<p[2]+26&&d>p[2]&&Math.hypot(b.vx,b.vy)>12)near=true}
  if(b.x<-6||b.x>W+6||b.y<-6||b.y>H+6)if(inn<0){let m=1e9;POCK.forEach((p,i)=>{const d=Math.hypot(b.x-p[0],b.y-p[1]);if(d<m){m=d;inn=i}})}
  if(inn>=0){pocket(b,inn);continue}
  if(mouth)continue;
  const wall=(ax,pos,side)=>{const vk=ax=='x'?'vx':'vy',v=Math.abs(b[vk]);b[ax]=pos;const sp=SPR.indexOf(side)<S.mods.spring;
   b[vk]=(side=='l'||side=='t'?1:-1)*Math.min(1450,v*(sp&&!dead?1.25:has('madrail')&&!dead?.98:.86)+(sp&&!dead&&v>30?90:0));
   if(v>28)sRail(v,b.x,sp&&!dead);
   if(v>28){b.wl=(b.wl||0)+1;if(b.k=='cue'&&!first)preW++}
   if(v>28&&energy>0){rails++;const up=base5?Math.max(1,Math.round(base5*CH.rail)):1;if(has('madrail')){mult+=up;energy+=.5;pop(b.x,b.y+14,'×'+fmt(mult),OCH,18)}else if(has('pong')&&rails%[4,4,3,2][Math.min(3,has('pong'))]==0){mult+=up;pop(b.x,b.y+14,'×'+fmt(mult),OCH,18)}b.glow=Math.max(b.glow,.6);if(sp){events++;mult+=up;energy-=.5;pop(b.x,b.y,'×'+fmt(mult),OCH,16);burst(b.x,b.y,OCH,4)}else{const n=15+15*has('rail');chips+=n;spend();pop(b.x,b.y,'+'+n,PAP,11)}}};
  if(b.x<b.r&&b.vx<0)wall('x',b.r,'l');else if(b.x>W-b.r&&b.vx>0)wall('x',W-b.r,'r');
  if(b.y<b.r&&b.vy<0)wall('y',b.r,'t');else if(b.y>H-b.r&&b.vy>0)wall('y',H-b.r,'b');
 }
 // столкновения
 for(let i=0;i<balls.length;i++)for(let j=i+1;j<balls.length;j++){
  const a=balls[i],b=balls[j],dx=b.x-a.x,dy=b.y-a.y,s=a.r+b.r,d2=dx*dx+dy*dy;if(d2>=s*s)continue;
  const d=Math.sqrt(d2)||.01,nx=dx/d,ny=dy/d,g=a.k=='ghost'?a:b.k=='ghost'?b:null;
  if(g){const o=g==a?b:a;if(g.cd<=0&&o.k!='ghost'&&Math.hypot(o.vx,o.vy)>60){g.cd=.35;g.vx=o.vx*.85+rnd(-60,60);g.vy=o.vy*.85+rnd(-60,60);g.glow=o.glow=1;play('whoosh',{g:.3,x:g.x,r:rnd(.9,1.3)});add(30+20*has('spirit'),g.x,g.y)}continue}
  const ma=a.r*a.r*(sits(a)?COOL.m:1),mb=b.r*b.r*(sits(b)?COOL.m:1),o=(s-d)/(ma+mb);a.x-=nx*o*mb;a.y-=ny*o*mb;b.x+=nx*o*ma;b.y+=ny*o*ma;
  const rv=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;if(rv<=0)continue;
  const J=1.95*rv/(ma+mb);a.vx-=J*mb*nx;a.vy-=J*mb*ny;b.vx+=J*ma*nx;b.vy+=J*ma*ny;
  if(rv>8)for(const[p,q]of[[a,b],[b,a]]){p.hits=(p.hits||0)+1;p.by=q.k=='cue'?'cue':q;if(p.k=='cue'){touched.add(q);first=first||q}}
  if(rv>28){sHit(rv,(a.x+b.x)/2);add(5,(a.x+b.x)/2,(a.y+b.y)/2);kick(a,b,rv);kick(b,a,rv)}
 }
 for(const b of balls.filter(q=>q.split)){b.split=false;const r=b.lv==3?8.6:6.6,v=Math.hypot(b.vx,b.vy),t=Math.atan2(b.vy,b.vx);balls.splice(balls.indexOf(b),1);
  for(const s of[-1,1])balls.push(mk('doll',b.x+Math.cos(t+s*1.57)*r,b.y+Math.sin(t+s*1.57)*r,{r,lv:b.lv-1,ord:b.ord,c:b.c,cd:.16,glow:1,shots:b.shots,vx:Math.cos(t+s*.5)*(v+140),vy:Math.sin(t+s*.5)*(v+140)}));
  burst(b.x,b.y,PAP,10);play('pop',{g:.45,x:b.x})}
}
function pocket(b,i){
 const p=POCK[i],isCue=b.k=='cue',gun=CAN.indexOf(i)<S.mods.cannon&&b.shots<2&&energy>0;
 if(!isCue){inc('pots');shotPots++;lastPot=rollT;if(has('engine'))for(const q of balls){const v=Math.hypot(q.vx,q.vy);if(q!=b&&q.k!='cue'&&v>12){const n=Math.min(1100,v*1.35+150);q.vx*=n/v;q.vy*=n/v}}if(shotPots>2)stop=Math.max(stop,.05);
  if(eats(i)&&bites.includes(i)){}else if(eats(i)){bites.push(i);mult=Math.max(1,Math.round(mult/2));if(base5)base5=Math.max(1,Math.round(base5/2));pop(Math.min(W-40,Math.max(40,p[0])),p[1]+(i<2?40:0),'Ням! ÷2',INK,26);play('bad',{g:.6,x:p[0]})}
  else{const n=100+60*has('deep'),k=2+has('allin')+(i<4?.5*has('corner'):has('side'));chips+=n;if(!hot5&&sharp(b,i)){hot5=true;keyN=shotPots+CH.hot+(S.kit=='aim'?3:0);if(base5)base5=0;pop(W/2,H*.2,'Точно!',OCH,30)}const late=shotPots>keyN;if(late&&!base5)base5=mult;const up=late?Math.max(1,Math.round(base5*CH.pot*k*(has('echo')&&shotPots%2==0?2:1))):0;mult=late?mult+up:Math.ceil(mult*k);if(!late&&has('echo')&&shotPots%2==0){mult=Math.ceil(mult*k);pop(W/2,H*.62,'Эхо!',OCH,30)}energy=Math.min(400,energy+14+12*has('batt'));eTop=Math.max(eTop,energy);if(!late)judge(b,i);pop(Math.min(W-40,Math.max(40,p[0])),Math.min(H-20,Math.max(30,p[1])),late?'+'+n:`+${n} ×${fmt(k*10)/10}`.replace('.',','),OCH,22);burst(Math.min(W,Math.max(0,p[0])),Math.min(H,Math.max(0,p[1])),0,18);shake=Math.min(14,shake+4);play('pocket',{g:.75,x:p[0],r:semi(Math.min(8,shotPots-1)*.4)})}
 }
 if(gun){b.shots++;const t=Math.atan2(H/2-p[1]+rnd(-120,120),W/2-p[0]);b.x=p[0]+Math.cos(t)*(p[2]+12);b.y=p[1]+Math.sin(t)*(p[2]+12);b.vx=Math.cos(t)*1050;b.vy=Math.sin(t)*1050;b.glow=1;spend();shake=Math.min(14,shake+5);burst(b.x,b.y,PAP,12);play('boom',{g:.5,r:1.7,x:p[0]});return}
 balls.splice(balls.indexOf(b),1);if(isCue){scratch=true;play('pocket',{g:.6,r:.8,x:p[0]});play('bad',{g:.5,d:.12})}
}
const moving=()=>balls.some(b=>b.vx||b.vy||b.mag>0||b.fuse>0&&energy>0);

/* ---------- ход игры ---------- */
const startM=()=>1+(S.nx.m||0)+S.heat*(1+has('dare')+(S.kit=='dare'?1:0))+has('coll')*S.seen.length+(S.used?0:3*has('start'))+S.mods.cue+3*(S.rush|0);
// точный удар: шар, в который попал биток (или который толкнул этот шар), сразу ушёл в лузу, ни обо что больше не стукнувшись
const CH={cold:2,hot:5,pot:.1,rail:.01},sharp=(b,i)=>b.shots==0&&!!first&&(b.hits==1&&(b.by=='cue'&&b==first||b.by==first)||b==first&&orders().some(o=>o&&b.ord===o.id&&o.p==i));let hot5=false,keyN=2,base5=0,bites=[],sat=false,payT=0,payA=0,payB=0,stop=0;
function shoot(a,p){if(S.phase!='aim')return;const c=cue();if(!c)return;S.phase='roll';S.shots--;inc('shots');chips=0;sat=false;base5=0;hot5=false;keyN=CH.cold;bites=[];const fs=!S.used;mult=startM();S.used++;payT=0;energy=eTop=Math.round(startE()*(brk?2:1)*(fs?1+has('start'):1));winds=rails=0;isBrk=brk;brk=false;first=null;preW=0;touched=new Set;tricks=[];events=0;rollT=0;lastPot=-9;kinged=false;shotPots=0;scratch=false;near=false;for(const b of balls){b.used=false;b.lit=false;b.fuse=0;b.booms=0;b.shots=0;b.cd=0;b.hits=0;b.wl=0;b.by=null}c.vx=Math.cos(a)*1350*p;c.vy=Math.sin(a)*1350*p;c.glow=1;play('cue',{g:.35+.5*p,x:c.x});hud()}
let note='';
function endShot(){
 let got=chips*mult,plus='';if(has('last')&&S.shots<=0){got*=3;plus+=' Последний шанс: ×3.'}if(has('jack')&&shotPots>=3){got*=4;plus+=' Джекпот: ×4!'}for(const b of balls)b.vx=b.vy=0;
 if(scratch){payA=payB=0;payT=1}
 if(scratch&&has('safe')&&!S.safe){S.safe=true;note='Страховка спасла банк. Счёт за этот удар пропал.';S.heat=0;putCue()}
 else if(scratch){note=S.pot+got>0?`Биток в лузе: ${fmt(S.pot+got)} сгорело.`:'Биток в лузе.';S.pot=0;S.heat=0;S.bs=0;putCue();shake=10}
 else{const q=!shotPots&&S.pot>0&&missQ(),cut=q?Math.floor(S.pot*q[0]):0;S.pot-=cut;S.bs=(S.bs||0)+1;payA=S.pot;S.pot+=got;payB=S.pot;payT=got?1.15:.5;S.heat=shotPots?S.heat+1:0;stat('shot',got);S.bsh=Math.max(S.bsh||0,got);S.bm=Math.max(S.bm||0,mult);if(S.v==3)stat('s2',got);stat('mult',mult);stat('pots1',shotPots);const fz=!hot5&&shotPots>2&&!isBrk?'Цепочка без точного удара. ':'';note=fz+(tricks.length?tricks.join(', ')+'!':shotPots?'':cut?`Промах! Сгорело ${fmt(cut)}: ${q[1].replace('половину','половина')} банка.`:'Ни одного шара в лузе — множитель риска сброшен.');if(cut){pop(W/2,H*.62,'−'+fmt(cut),INK,30);play('bad',{g:.45})}note+=plus;if(got)sTotal(got);if(got)pop(W/2,H*.72,'+'+fmt(got),OCH,44)}
 if(S.nx.bet){S.nx.bet=0;const ok=shotPots>1&&!scratch;if(ok)S.money+=9;note+=ok?' Спор твой: +9 жетонов!':' Спор проигран.';toast(ok?'Спор выигран: +9 жетонов':'Спор проигран')}
 if(foe().b=='steal'&&S.shots>0){let n=0;for(;n<=foe().lv;n++){const t=balls.filter(b=>b.k!='cue');if(t.length<3)break;const b=pick(t);balls.splice(balls.indexOf(b),1);burst(b.x,b.y,PAP,12);pop(b.x,b.y,'Стащил!',PAP,20)}if(n)play('whoosh',{g:.5})}
 if(balls.filter(b=>b.k!='cue').length<2){const swept=balls.length<2;balls=balls.filter(b=>b.k=='cue');if(swept&&!S.swept){S.swept=true;S.money+=2;stat('swept',1);note+=' Стол очищен: +2 жетона!'}rack();pop(W/2,H*.82,LAYS[S.lay][0],PAP,24)}
 for(let k=0;k<20;k++)separate();
 S.tilt=pick([0,1,2,3])*Math.PI/2;S.phase='aim';if(kingNow()){newRule();S.eat=pick([0,1])}newOrder();if(foe().b=='tilt'||kingNow())paint();
 if(S.shots<=0){if(S.pot)take();else lose()}
 goals();hud();
}
function take(){if(S.phase!='aim'||!S.pot||held())return;S.bs=0;stat('heat',S.heat);goals();S.score+=S.pot;S.pot=0;S.heat=0;note='Забрал. Множитель снова с ×1.';play('chips',{g:.75});
 if(S.score>=foe().t){S.phase='won';hud();setTimeout(won,700)}else if(S.shots<=0)lose();else hud()}
$('take').onclick=()=>{wake();take()};
function lose(){S.phase='over';hud();setTimeout(over,700)}
let runWas='';function keepRun(){const on=['aim','roll','card','shop','won','intro','event','path'].includes(S.phase),v=on?JSON.stringify(S):S.phase=='over'?'-':'';if(v&&v!=runWas){runWas=v;store.set('luza.run',v)}}
// длинные числа и имена ужимаются, а не обрезаются
const fitW=e=>{if(!e||!e.clientWidth)return;e.style.fontSize='';const z=parseFloat(getComputedStyle(e).fontSize),w=Math.max(e.scrollWidth,e.children.length>1?[...e.children].reduce((a,c)=>a+c.scrollWidth,8):0);if(w>e.clientWidth)e.style.fontSize=Math.max(11,Math.floor(z*e.clientWidth/w*2-.6)/2)+'px'};
const takeT=v=>`<span>Забрать</span><b id="tv">${fmt(v)}</b>`;
function hud(){keepRun();const f=foe(),roll=S.phase=='roll';$('who').textContent=f.n;$('goal').innerHTML=`<i>${fmt(S.score)}</i> / ${fmt(f.t)}`;$('gb').style.width=Math.min(100,S.score/f.t*100)+'%';$('rule').textContent=f.r||`Стол ${S.round+1}. ${LAYS[S.lay]?LAYS[S.lay][0]:'Обычные правила'}.`;if($('pic').dataset.k!=f.a){$('pic').dataset.k=f.a;$('pic').innerHTML=face(f.a)}
 const m=maxS();$('shots').innerHTML=Array.from({length:m},(_,i)=>`<i class="${i<S.shots?'':'off'}"></i>`).join('');$('shots').setAttribute('aria-label','Осталось ударов: '+S.shots);
 const t=$('take'),bank=!roll&&S.pot>0,hl=S.phase=='aim'&&bank?held():0,enough=S.score+S.pot>=f.t;t.disabled=!(S.phase=='aim'&&bank)||hl>0;
 t.innerHTML=hl?`<span>Ещё ${hl} ${pl(hl,'удар','удара','ударов')}</span><b>${fmt(S.pot)}</b><em>Ставка: банк пока у Лиса</em>`:takeT(S.pot)+`<em>${enough?'Хватит для победы!':S.heat?`или рискни: старт ×${startM()}${missQ()?', промах −'+missQ()[2]:''}`:missQ()?`промах сожжёт ${missQ()[1]}`:'или бей дальше'}</em>`;
 t.classList.toggle('win',bank&&enough&&!hl);$('hud').className=roll?'go':bank?'bank':'';
 if(!roll)$('pot').textContent=(P.st.shots||0)<4&&S.phase=='aim'?'Тяни палец в любом месте экрана, не обязательно от шара.':brk?'Разбой: энергии вдвое больше, трюки не считаются.':order?'Забей подсвеченный шар в подсвеченную лузу.':'Прямого удара нет. Попробуй от борта!';
 GR.say($('rule').textContent,note);shown='';live();fitW($('foe').querySelector('.t'));fitW(t.querySelector('b'));fitW(t.querySelector('em'))}
/* ---------- огонь на множителе ---------- */
// пороги множителя: [с какого, высота, краски от края к середине]. Чем выше, тем больше огонь; под конец он обугливается по краям
const OR='#e2621e',FIRE=[[10,95,[OR,OR,OCH]],[40,150,[OR,OCH,PAP]],[200,215,[OR,OCH,PAP]],[2000,280,[INK,OR,OCH]],[5e4,350,[INK,OCH,PAP]]];
const NB=H-44; // нижний край цифр на сукне
let fT=0,fH=0,fC=FIRE[0][2],shown='',punch=0;
const fireLv=m=>{let l=0;for(const f of FIRE)if(m>=f[0])l++;return l};
// огонь считается по точкам: шум ползёт вверх, жар падает с высотой, завитки даёт двойное искажение шума
const FN=new Float32Array(65536);{let q=9;for(let i=0;i<65536;i++){q=q*16807%2147483647;FN[i]=q/2147483647}}
const noise=(x,y)=>{const a=Math.floor(x),b=Math.floor(y);let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);const i=a&255,j=(b&255)<<8,k=(a+1)&255,l=((b+1)&255)<<8;return(FN[i+j]*(1-u)+FN[k+j]*u)*(1-v)+(FN[i+l]*(1-u)+FN[k+l]*u)*v};
const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
// жар → чистые контуры, как вырезанные из линолеума: обходим сетку и собираем замкнутые линии по уровню
const FZ=5.5,FW=Math.ceil(W/FZ)+3,FM=88,FF=new Float32Array(FW*FM),FX=new Int32Array(FW*FM*2),FPX=new Float32Array(FW*FM*2),FPY=new Float32Array(FW*FM*2),SEG=[[],[3,2],[2,1],[3,1],[1,0],[3,0,1,2],[2,0],[3,0],[0,3],[0,2],[0,1,2,3],[0,1],[1,3],[1,2],[2,3],[]];
function contour(c,rows,lim,base){FX.fill(-1);const at=(e,i,j)=>{let k,a,b;if(e==0||e==2){const J=e?j:j+1;k=(J*FW+i)*2;a=FF[J*FW+i];b=FF[J*FW+i+1];FPX[k]=i+(lim-a)/(b-a||1e-6);FPY[k]=J}else{const I=e==1?i+1:i;k=(j*FW+I)*2+1;a=FF[j*FW+I];b=FF[(j+1)*FW+I];FPX[k]=I;FPY[k]=j+(lim-a)/(b-a||1e-6)}return k};
 for(let j=0;j<rows-1;j++)for(let i=0;i<FW-1;i++){const o=j*FW+i,q=(FF[o]>lim)|(FF[o+1]>lim)<<1|(FF[o+FW+1]>lim)<<2|(FF[o+FW]>lim)<<3,g=SEG[q];for(let n=0;n<g.length;n+=2)FX[at(g[n],i,j)]=at(g[n+1],i,j)}
 c.beginPath();for(let k=0;k<FX.length;k++){if(FX[k]<0)continue;let e=k,f=1,n=0;while(FX[e]>=0&&n++<4000){const z=FX[e],x=(FPX[e]-1)*FZ,y=base-(FPY[e]-5)*FZ;f?c.moveTo(x,y):c.lineTo(x,y);f=0;FX[e]=-1;e=z}c.closePath()}c.fill()}
function fireDraw(){if(fH<4)return;const base=H+6,t=calm?3:3+fT,rows=Math.min(FM,Math.ceil((fH+50)*1.55/FZ)+9);
 for(let j=0;j<rows;j++)for(let i=0;i<FW;i++){const x=(i-1)*FZ,y=(j-5)*FZ;if(!j||!i||i==FW-1||j==rows-1){FF[j*FW+i]=0;continue}
  const mid=1-Math.pow(Math.abs(x/W*2-1),4)*.4,tall=(fH+50)*mid*(.42+1.0*noise(x*.021+t*.5,t*.8)),v=Math.max(0,y)/tall;if(v>1.5){FF[j*FW+i]=0;continue}
  const a=noise(x*.016+3,y*.012-t*1.4)-.5,c=noise(x*.03+a*2.4+20,y*.014-t*1.9)-.5,sx=x+(a*52+Math.sin(y*.036-t*4.2+a*5)*13)*Math.min(1.2,v+.15),n=noise(sx*.04,y*.0115-t*2.3+c*1.2)*.74+noise(sx*.085+50,y*.024-t*3.6)*.26,s=Math.max(0,14-x,x-W+14)/14;
  FF[j*FW+i]=Math.max(0,1-v*.92-s*s*.5+(n-.5)*(.85+1.1*Math.min(1,v+.1))+Math.min(0,y)/28)}
 (fC[0]==INK?[.3,.44,.92]:[.3,.66,1]).forEach((l,i)=>{cx.fillStyle=fC[i];contour(cx,rows,l,base)})}
// станок: «чик — чух», темп растёт вместе с множителем
let prT=0,prN=0,prQ=0,fl0=0;const PRESS=[3.4,4.6,6,7.4,9,11];
function pressStep(dt,l){const m=PACKS[pack].m;if(m.press&&S.phase=='roll'&&mult>2&&!slo&&$('ov').hidden){if(musOn()){const q=[2,3,3,4,4,6][l],b=beat(),at=n=>{const f=(n%q)/q;return Math.floor(n/q)+(q==2&&n%2?.66:f)};if(prQ!=q){prQ=q;prN=Math.ceil(b*q)}let k=0;while(at(prN)<b+.07&&k++<4){const d=(at(prN)-b)*60/MUS.bpm;if(d>-.03)play('press',{g:(prN%2?.26:.34)+.03*l,i:prN%2,r:1+.025*l,d:Math.max(0,d)});prN++}return void prStrike(l,m)}prT-=dt*PRESS[l];if(prT<=0){prT=Math.max(0,prT+1);play('press',{g:(prN%2?.26:.34)+.03*l,i:prN++%2,r:1+.025*l})}}else prT=prN=prQ=0;prStrike(l,m)}
const prStrike=(l,m)=>{if(l&&!fl0&&m.strike)play('strike',{g:.45});fl0=l};
function fireStep(dt){fT+=dt;const m=S.phase=='roll'?mult:0,l=fireLv(m);pressStep(dt,l);const want=l?FIRE[l-1][1]:0;if(l)fC=FIRE[l-1][2];fH+=(want-fH)*Math.min(1,dt*(want>fH?6:2.4));sFire($('ov').hidden?l:0);punch=Math.max(0,punch-dt*4.5);
 if(!calm&&l>1&&sparks.length<120&&Math.random()<dt*l*7)sparks.push({x:rnd(30,W-30),y:H-fH*rnd(.4,1),vx:rnd(-20,20),vy:-rnd(50,150),l:1,c:pick([OCH,PAP,OR])})}
const setT=(e,t)=>{if(e.textContent!==t)e.textContent=t};
function live(){const t='×'+fmt(mult);if(t!=shown){if(S.phase=='roll'&&shown)punch=Math.min(1.2,punch+.55);shown=t;setT($('mu'),t)}setT($('ch'),fmt(chips));$('eb').style.width=Math.min(100,energy/eTop*100)+'%';
 if(S.phase=='roll'){const g=chips*mult,w=g+S.pot+S.score>=foe().t;$('hud').className=w?'go win':'go';const h=`<small>${w?'Хватит!':'За удар'}<u>${S.pot?'в банке '+fmt(S.pot):w?'стол твой':'бьём'}</u></small><b>${fmt(g)}</b>`;if($('pot').dataset.h!==h){const p=$('pot');p.dataset.h=h;p.innerHTML=h;p.classList.remove('tt');const[l,b]=p.children,over=()=>l.offsetWidth+b.offsetWidth+36-p.clientWidth;if(over()>0){p.classList.add('tt');if(S.pot)l.lastChild.textContent='банк '+fmt(S.pot);const m=p.clientWidth-l.offsetWidth-24;if(b.offsetWidth>m)b.style.fontSize=Math.max(14,Math.floor(30*m/b.offsetWidth))+'px'}}}else $('pot').dataset.h=''}

function show(h){tipOff();$('ov').classList.remove('home');$('ov').classList.toggle('wallp',S.phase=='menu');$('card').innerHTML=h;$('ov').hidden=false;$('ov').scrollTop=0;const gl=$('card').querySelector('.goal');if(gl){const m=gl.parentElement.clientWidth-gl.previousElementSibling.offsetWidth-14;if(gl.offsetWidth>m)gl.style.fontSize=Math.floor(parseFloat(getComputedStyle(gl).fontSize)*m/gl.offsetWidth)+'px'}for(const c of $('card').querySelectorAll('canvas[data-k]'))icon(c,c.dataset.k);const b=$('card').querySelector('button:not(:disabled)');if(b)b.focus({preventScroll:true})}
const go=()=>{$('ov').hidden=true;cv.focus({preventScroll:true})};
const can=k=>`<canvas data-k="${k}" width="16" height="16"></canvas>`;
// главный экран. later — как продолжить отложенный забег
let later=null;
const scene=()=>`<div class="scene">${SCENE}<h1 aria-label="FirePool"><em aria-hidden="true">Fire</em><span aria-hidden="true">P${OB8}${OB3}L</span></h1>${port(later?foe().a:'owl')}</div>`;
function menu(){S.phase='menu';const h=later,n=S.round+1;show(`${scene()}<div class="panel">${h?`<button id="go">Продолжить<small>Стол ${n}, ${foe().n}</small></button><button class="alt" id="nw">Новая игра</button>`:'<button id="go">Играть</button>'}<nav><button id="wd">Магазин</button><button id="rt">Рейтинг</button><button id="gl">Задания<small>${P.done.length} из ${GOALS.length}</small></button><button id="hw">Правила</button><button id="sb">Настройки</button><button id="wl">Стена славы<small>${P.st.fuses||0} из 6</small></button></nav><div class="foot"><span>${best?`Рекорд: ${best} ${pl(best,'стол','стола','столов')}`:'Бильярд с бомбами'}</span>${purse()}</div></div>`);
 $('ov').classList.add('home');if(document.activeElement)document.activeElement.blur();const fresh1=()=>{wake();kits(menu)};
 $('go').onclick=()=>{if(!h)return fresh1();wake();later=null;h()};
 if(h){const b=$('nw');b.onclick=()=>{if(S.round&&!b.dataset.sure){b.dataset.sure=1;b.textContent='Точно? Забег сгорит';b.className='red';return}fresh1()}}
 $('wd').onclick=()=>ware('ball',menu);$('rt').onclick=()=>ranks(menu);$('sb').onclick=()=>settings(menu);$('hw').onclick=()=>help(menu);$('gl').onclick=()=>tasks(menu);$('wl').onclick=()=>wall(menu)}
// выйти из-за стола, не теряя забег
function leave(){const ph=S.phase;later=()=>{S.phase=ph;go();hud()};menu()}
const pl=(n,a,b,c)=>n%10==1&&n%100!=11?a:n%10>1&&n%10<5&&(n%100<10||n%100>20)?b:c;
function intro(){payT=0;$('take').classList.remove('bump');if(S.round==6&&!S.kg&&P.st.fuses>=6)S.kg=1;S.phase='intro';S.score=S.pot=S.heat=S.bs=0;S.shots=maxS();note='';table();hud();const f=foe();show(`${bill(f.a,f.n)}<p class="quo">«${f.s}»</p><div class="need"><span>${turn()>5&&!kingNow()?`Круг ${foe().c+1}. `:''}Набери<br>за ${S.shots} ${pl(S.shots,'удар','удара','ударов')}</span><b class="goal">${fmt(f.t)}</b></div>${S.nx.bet?'<p class="law"><strong>Спор</strong>Забей два шара первым ударом и получи 9 жетонов.</p>':''}${S.nx.cut?'<p class="law"><strong>Темно</strong>На этом столе на один удар меньше.</p>':''}${S.nx.m?'<p class="law"><strong>Играет марш</strong>+3 к начальному множителю каждого удара.</p>':''}${f.r?`<p class="law"><strong>${S.hard?'Злое правило хозяина':'Правило хозяина'}</strong>${f.ir||f.r}</p>`:''}<p class="ctr sm">Расстановка: ${LAYS[S.lay][0].toLowerCase()}</p>${!P.st.shots&&!S.round?`<ul class="how"><li>${can('plain')}<span><b>Точный удар:</b> шар от битка сразу в лузу. Он зажигает цепочку, и ещё 5 шаров умножают счёт</span></li><li>${can('coin')}<span><b>Заказ:</b> подсвеченный шар в подсвеченную лузу, ×5</span></li><li>${can('cue')}<span><b>Забери</b> очки или рискуй дальше. Биток в лузе сжигает банк</span></li></ul>`:''}${mine()}<button id="go">Играть</button>`);$('go').onclick=()=>{wake();S.phase='aim';mult=startM();go();hud()}}
function won(){const hard=S.hard,was=P.st.foes||0,pay=5+S.shots+(foe().b?1:0)+(hard?3:0)-(S.kit=='trade'?2:0);const gold=1+Math.min(S.round+1,9)+(kingNow()?15:0),kw=kingNow(),f1=kw&&!P.own.includes('ball:king');if(kw){inc('king');if(f1)P.own.push('ball:king')}S.money+=pay;P.coins+=gold;stat('foes',S.round+1);if(S.used<=2)stat('one',1);S.round++;S.hard=0;S.nx={};S.path=-1;S.ev=newEvent();goals();for(const k in KITS)if(KITS[k].need>was&&kitOn(k))toast(`Открыт новый кий: «${KITS[k].n}»`);if(S.round>best&&S.v==3){best=S.round;S.rec=1;store.set('luza.best',best)}
 S.phase='card';S.msg=`+${pay} ${pl(pay,'жетон','жетона','жетонов')} на вечер и +${cn(gold)} в копилку${S.round==6?(P.st.fuses>=6?'. Все шестеро обыграны! Но в дверях стоит кто-то седьмой.':'. Все шестеро обыграны! Второй круг злее: правила строже.'):turn()%6==0?'. Новый круг, ещё злее.':''}`;deal(hard);if(hard)S.msg+='. За злой стол карты только редкие и легендарные';topOf(evening());if(window.RATE)RATE.push();kw?crown(f1):cards()}
/* ---------- выбор кия, развилка, случайные встречи ---------- */
function begin(k){S=fresh(k);later=null;P.kit=k;save();if(k=='trade'){S.phase='shop';table();hud();roll();shop('Барыга заходит с чёрного хода. Закупись перед первым столом.')}else intro()}
function kits(back){if(!P.st.shots)return begin('wood');const on=KITS[P.kit]&&kitOn(P.kit)?P.kit:'wood';
 show(`<div class="row"><h2>Выбери кий</h2><button class="alt" id="x" aria-label="Назад">×</button></div><div class="perks">${Object.keys(KITS).map(k=>{const q=KITS[k],o=kitOn(k);return`<button class="perk${o?'':' lock'}" data-kit="${k}" ${o?'':'disabled'} ${k==on?'data-own':''}><span class="art">${vs(q.i)}</span><span class="tx"><strong>${q.n}</strong>${o?'':`<small>Пройди ${q.need} ${pl(q.need,'стол','стола','столов')} за вечер</small>`}${kitT(k)}</span></button>`}).join('')}</div><p class="sm">Кий остаётся с тобой до конца вечера.</p>`);
 $('x').onclick=back;for(const b of $('card').querySelectorAll('[data-kit]'))b.onclick=()=>{wake();play('card',{g:.7});begin(b.dataset.kit)}}
const hub=()=>{if(S.ev)return event();S.phase='shop';shop()};
const kingNext=()=>S.round==6&&!!(S.kg||P.st.fuses>=6);
const onward=()=>S.round&&!kingNext()?path():intro();
// две двери: по порядку или к более злому хозяину. Обыгранный раньше срока второй раз за круг не попадётся
function path(){const n=turn()%6;if(!n||!S.ord)S.ord=n&&S.ord||[0,1,2,3,4,5];S.hard=0;if(S.path<n)S.path=n<5?n+1+(Math.random()*(5-n)|0):n;S.phase='path';keepRun();
 const door=h=>{const keep=S.ord;if(h){S.ord=[...keep];S.ord.splice(n,0,S.ord.splice(S.path,1)[0]);S.hard=1}const f=foe(),o=`<button class="door${h?' evil':''}" data-d="${h}"><span class="dp">${face(f.a)}</span><small>${h?'Злой стол':'Обычный стол'}</small><strong>${f.n}</strong><b>${fmt(f.t)}</b><span>${f.r||'Без особых правил.'}</span><em>${h?'Награда: редкая или легендарная карта и +3 жетона':'Награда: карта на выбор'}</em></button>`;S.ord=keep;S.hard=0;return o};
 show(`<h2 class="ctr">Куда дальше?</h2><div class="doors">${door(0)}${door(1)}</div>${mine()}`);
 for(const b of $('card').querySelectorAll('[data-d]'))b.onclick=()=>{wake();play('card',{g:.7});if(b.dataset.d=='1'){S.ord.splice(n,0,S.ord.splice(S.path,1)[0]);S.hard=1}intro()}}
const jet=n=>`${n} ${pl(n,'жетон','жетона','жетонов')}`;
// встреча: имя, слова, рисунок, когда бывает, что выбрать [название, что будет, действие, нельзя]
const EV={
swap:{n:'Карточный меняла',s:'Одну мне, две тебе. Какие — не скажу.',i:'<rect x="6" y="9" width="20" height="28" fill="#f1e3c2" stroke="#1b1512" stroke-width="3" transform="rotate(-10 16 23)"/><rect x="22" y="12" width="20" height="28" fill="#c2281d" stroke="#1b1512" stroke-width="3" transform="rotate(9 32 26)"/><path d="M32 19l6 8-6 8-6-8z" fill="#f1e3c2"/>',ok:()=>swapC().length,mk:()=>({c:pick(swapC())}),
 o:e=>[['Меняюсь',`Отдашь «${CARDS[e.c][0]}»${has(e.c)>1?` со всеми уровнями (${has(e.c)})`:''}, получишь две случайные карты`,()=>{delete S.cards[e.c];let z=null;const g=[];for(let i=0;i<2;i++){const q=Object.keys(CARDS).filter(k=>!FUSE[k]&&!S.fused[k]&&k!=e.c&&!g.includes(k)&&has(k)<CARDS[k][3]);if(q.length){const k=pick(q);g.push(k);z=take1(k)||z}}return[`Меняла отдал ${g.map(k=>'«'+CARDS[k][0]+'»').join(' и ')}.`,z]}],['Оставлю себе','Карта останется у тебя',()=>['Меняла пожал плечами и ушёл.']]]},
bet:{n:'Спорщик у стойки',s:'Спорим, первым ударом двух шаров не забьёшь?',i:'<circle cx="16" cy="27" r="11" fill="#f1e3c2" stroke="#1b1512" stroke-width="3.500"/><path d="M4 43H44" stroke="#1b1512" stroke-width="4"/><circle cx="34" cy="27" r="11" fill="#c2281d" stroke="#1b1512" stroke-width="3.500"/>',ok:()=>S.money>2,
 o:()=>[['По рукам','Ставишь 3 жетона. Забьёшь за следующим столом два шара первым ударом — получишь 9',()=>{S.money-=3;S.nx.bet=1;return['Спор в силе: два шара первым ударом.']}],['Я не спорю','Жетоны останутся при тебе',()=>['Спорщик вернулся к своему стакану.']]]},
old:{n:'Старый маркёр',s:'Садись, покажу один приём. Мне уже без надобности.',i:cuL+'<path d="M43 45L6 5" stroke="#1b1512" stroke-width="6"/><path d="M42 44L7 6" stroke="#c2281d" stroke-width="2"/><circle cx="24" cy="25" r="8" fill="#f1e3c2" stroke="#1b1512" stroke-width="3.500"/>',ok:()=>upList().length,mk:()=>({c:pick(upList())}),
 o:e=>[['Учиться',`«${CARDS[e.c][0]}» станет на уровень сильнее`,()=>{const z=take1(e.c);return[`«${CARDS[e.c][0]}» теперь сильнее.`,z]}],['Лучше угости','Маркёр даст 4 жетона',()=>{S.money+=4;return['Маркёр отсыпал 4 жетона.']}]]},
box:{n:'Ящик без подписи',s:'Стоит у двери и тикает. Чей, никто не признаётся.',i:'<rect x="5" y="17" width="38" height="25" fill="#f1e3c2" stroke="#1b1512" stroke-width="3.500"/><path d="M5 25H43M16 17V42M32 17V42" stroke="#1b1512" stroke-width="3"/><circle cx="24" cy="32" r="6" fill="#c2281d" stroke="#1b1512" stroke-width="2.500"/><path d="M24 15V9M15 13L11 8M33 13L37 8" stroke="#efa32c" stroke-width="4"/>',ok:()=>S.deck.length<18,
 o:()=>[['Забрать','Две бомбы лягут в твой набор шаров',()=>{S.deck.push('bomb','bomb');return['Теперь на столе на две бомбы больше.']}],['Сдать бармену','Бармен даст за него 4 жетона',()=>{S.money+=4;return['Бармен отсчитал 4 жетона.']}]]},
dark:{n:'Пробки выбило',s:'Чинить до утра. Или плати за срочность.',i:'<path d="M27 3L10 27H22L18 45L38 19H25Z" fill="#efa32c" stroke="#1b1512" stroke-width="3.500"/>',ok:()=>S.round>1,
 o:()=>[['Заплатить монтёру',`Стоит 4 жетона, у тебя ${S.money}`,()=>{S.money-=4;return['Свет дали. Монтёр доволен.']},S.money<4],['Играть впотьмах','За следующим столом на один удар меньше',()=>{S.nx.cut=1;return['Сыграешь почти на ощупь: на один удар меньше.']}]]},
piano:{n:'Тапёр',s:'Сыграть что-нибудь под твой удар?',i:'<rect x="4" y="11" width="40" height="27" fill="#f1e3c2" stroke="#1b1512" stroke-width="3.500"/><path d="M14 11V38M24 11V38M34 11V38" stroke="#1b1512" stroke-width="2"/><path d="M14 11V27M24 11V27M34 11V27" stroke="#1b1512" stroke-width="6"/>',ok:()=>S.money>3,
 o:()=>[['Заказать марш','Стоит 4 жетона. За следующим столом +3 к начальному множителю',()=>{S.money-=4;S.nx.m=3;return['За следующим столом играет марш: +3 к начальному множителю.']}],['Не сегодня','Поиграет что-нибудь для себя',()=>['Тапёр заиграл что-то грустное.']]]}};
const swapC=()=>Object.keys(S.cards).filter(k=>!FUSE[k]);
function newEvent(){if(S.round<2||kingNext()||Math.random()>.55)return null;const q=Object.keys(EV).filter(k=>k!=S.le&&k!='swap'&&EV[k].ok());if(S.le!='swap'&&swapC().length)q.push('swap');if(!q.length)return null;const k=pick(q);S.le=k;return{k,...(EV[k].mk?EV[k].mk():{})}}
function event(){let e=EV[S.ev.k];if(S.ev.c&&!(S.ev.k=='swap'?swapC():upList()).includes(S.ev.c)){const q=S.ev.k=='swap'?swapC():upList();if(!q.length){S.ev=null;return hub()}S.ev.c=pick(q)}S.phase='event';keepRun();const o=e.o(S.ev);
 show(`<div class="boss"><span class="bf ei">${vs(e.i)}</span><div><strong>${e.n}</strong><p class="qe">«${e.s}»</p></div></div><div class="row"><span>В кармане</span><span class="purse">${can('chip')}<b>${S.money}</b></span></div><div class="opts">${o.map(([a,b,,x],i)=>`<button class="${i?'alt':''}" data-o="${i}" ${x?'disabled':''}>${a}<small>${b}</small></button>`).join('')}</div>${mine()}`);play('whoosh',{g:.3});
 for(const b of $('card').querySelectorAll('[data-o]'))b.onclick=()=>{wake();const[m,z]=o[+b.dataset.o][2]();S.ev=null;S.phase='shop';play('chips',{g:.5});goals();keepRun();if(z)return fusion(z);shop(m)}}
/* ---------- афиша вечера: картинка, которую можно отправить ---------- */
const evening=()=>({r:S.round,s:S.bsh||0,m:S.bm||0,kit:S.kit,f:foe().a,c:Object.keys(S.cards).slice(0,7),rec:S.rec||0});
function topOf(d){const t=P.top;if(d.r&&S.v==3&&(!t||d.r>t.r||d.r==t.r&&d.s>t.s)){P.top=d;save()}}
const imgOf=u=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=u});
const svgOf=(q,w,h=w)=>imgOf('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(q.replace('<svg ',`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `).replace(/xmlns="http:\/\/www.w3.org\/2000\/svg"([^>]*)xmlns="http:\/\/www.w3.org\/2000\/svg"/,'xmlns="http://www.w3.org/2000/svg"$1')));
async function drawPoster(d){const w=1080,h=1350,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),F=(z,b=700)=>`${b} ${z}px Oswald,"Arial Narrow",sans-serif`;
 if(document.fonts)await Promise.all([700,600,500].map(b=>document.fonts.load(F(60,b),'Ая0A×').catch(()=>{})));
 x.fillStyle=RED;x.fillRect(0,0,w,h);x.fillStyle='#981c13';for(let i=0;i<18;i++){const a=i/18*6.2832+.07;x.beginPath();x.moveTo(540,620);x.arc(540,620,1300,a,a+.17);x.fill()}
 const fit=(t,z,m,b)=>{x.font=F(z,b);const q=x.measureText(t).width;if(q>m)x.font=F(z*m/q,b)};
 // название: FIRE и POOL с шарами вместо O
 x.textBaseline='alphabetic';x.textAlign='left';x.font=F(178);const g=x.createLinearGradient(0,60,0,215);const a1=x.measureText('FIRE').width,a2=x.measureText('P').width,a3=x.measureText('L').width,bz=142,tot=a1+44+a2+bz*2+20+a3;let X=540-tot/2;const Y=212;x.fillStyle=OCH;x.fillText('FIRE',X,Y);X+=a1+44;x.fillStyle=PAP;x.fillText('P',X,Y);X+=a2+6;const[b8,b3]=await Promise.all([svgOf(OB8.replace(/<text[^]*?<\/text>/,''),bz*2),svgOf(OB3.replace(/<text[^]*?<\/text>/,''),bz*2)]),dig=t=>{x.save();x.fillStyle=INK;x.textAlign='center';x.font=F(62);x.fillText(t,X+bz/2,Y-bz/2+22);x.restore()};x.drawImage(b8,X,Y-bz-1,bz,bz);dig('8');X+=bz+6;x.drawImage(b3,X,Y-bz-1,bz,bz);dig('3');X+=bz+8;x.fillText('L',X,Y);
 // портрет
 const I=HOST.includes(d.f)?await imgOf(src('l-'+d.f)):await svgOf(RAT,1000),ph=640,pw=ph*(I.naturalWidth||1)/(I.naturalHeight||1);x.drawImage(I,540-pw/2,876-ph,pw,ph);
 // бумага снизу
 const n=[[0,862],[90,850],[200,868],[330,846],[470,864],[610,848],[760,870],[900,850],[1000,866],[1080,852]];const paper=(dy,q)=>{x.fillStyle=q;x.beginPath();n.forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](a,b+dy));x.lineTo(w,h);x.lineTo(0,h);x.fill()};paper(0,INK);paper(14,PAP);
 x.textAlign='center';x.fillStyle=INK;const big=d.r?`${d.r} ${pl(d.r,'стол','стола','столов')} за вечер`:'Первый стол не сдался';fit(big.toUpperCase(),124,960);x.fillText(big.toUpperCase(),540,1008);
 x.fillStyle='#a51f16';const l2=`Лучший удар ${fmt(d.s)}, множитель ×${fmt(d.m)}`;fit(l2,54,960,600);x.fillText(l2,540,1080);
 // карты вечера
 const cs=[...d.c];const z=96,gp=16,W1=(z+gp)*(cs.length+1)-gp;let cxp=540-W1/2;const box=async(q,r)=>{x.fillStyle=r>1?'#f3c9ae':'#fbf2dc';x.fillRect(cxp,1116,z,z);x.drawImage(await svgOf(q,z*2),cxp+9,1125,z-18,z-18);x.strokeStyle=INK;x.lineWidth=6;x.strokeRect(cxp,1116,z,z);cxp+=z+gp};
 await box(vs((KITS[d.kit]||KITS.wood).i),0);for(const k of cs)if(CARDS[k])await box(cimg(k),CARDS[k][2]);
 x.fillStyle=INK;x.fillRect(0,1246,w,104);x.fillStyle=PAP;x.font=F(46,600);x.textAlign='left';x.fillText(`Кий «${(KITS[d.kit]||KITS.wood).n}»`,54,1315);x.textAlign='right';x.fillText('@fire_pool_bot',w-54,1315);
 if(d.rec){x.save();x.translate(866,330);x.rotate(.16);x.fillStyle=INK;x.beginPath();for(let i=0;i<36;i++){const q=i%2?112:132,a=i/36*6.2832;x.lineTo(Math.cos(a)*q,Math.sin(a)*q)}x.fill();x.fillStyle=OCH;x.beginPath();x.arc(0,0,104,0,7);x.fill();x.fillStyle=INK;x.textAlign='center';x.font=F(44);x.fillText('НОВЫЙ',0,-4);x.fillText('РЕКОРД',0,46);x.restore()}
 return c}
let posN=0;
async function poster(d,back){const id=++posN,head='<div class="row"><h2>Афиша</h2><button class="alt" id="x" aria-label="Закрыть">×</button></div>',end=()=>{$('x').onclick=()=>{posN++;back()}};show(head+'<p class="ctr" role="status">Печатаем…</p>');end();
 let c;try{c=await drawPoster(d)}catch(e){if(id==posN){show(head+'<p class="ctr">Афиша не напечаталась. Проверь интернет и попробуй ещё раз.</p>');end()}return}if(id!=posN)return;
 const txt=d.r?`Мой вечер в FirePool: ${d.r} ${pl(d.r,'стол','стола','столов')}, лучший удар ${fmt(d.s)}. Обыграешь?`:'Попробуй пройти первый стол в FirePool!';
 let url='',file=null;try{url=c.toDataURL('image/png');const b=await new Promise(ok=>c.toBlob(ok,'image/png'));file=new File([b],'FirePool.png',{type:'image/png'})}catch(e){}if(id!=posN)return;
 let can=false;try{can=!!(file&&navigator.canShare&&navigator.canShare({files:[file]}))}catch(e){}
 show(`${head}<div class="post"></div>${can?'<button id="sh">Отправить афишу</button>':''}${window.tgShare?`<button class="${can?'alt':''}" id="tgs">Позвать друзей в Telegram</button>`:url&&!can&&!window.claude?'<a class="btn" id="dl" download="FirePool.png">Скачать картинку</a>':''}<p class="sm ctr">${can?'Картинку можно и сохранить: подержи на ней палец.':'Чтобы сохранить афишу, подержи на ней палец или сделай скриншот.'}</p>`);end();
 const p=$('card').querySelector('.post');if(url){const i=new Image;i.alt=txt;i.src=url;p.append(i);if($('dl'))$('dl').href=url}else p.append(c);
 if($('sh'))$('sh').onclick=()=>navigator.share({files:[file],text:txt}).catch(()=>{});if($('tgs'))$('tgs').onclick=()=>window.tgShare(txt)}
function crown(f1){keepRun();show(`${bill('rat','Подполье твоё')}<p class="quo">«Сорок лет за этим столом. Ладно. Ключи на стойке, свет погасишь сам».</p>${f1?`<div class="prize">${can('ball:king')}<span><strong>Биток «Корона»</strong><br>Такой есть только у победителей. Надеть можно в магазине.</span></div>`:`<p class="ctr">Ты обыграл хозяина подполья уже ${P.st.king} ${pl(P.st.king,'раз','раза','раз')}.</p>`}<button id="kk">Играть дальше</button>`);play('trick',{g:.6,i:4});play('total',{g:.7,i:3,d:.3});$('kk').onclick=()=>cards()}
function roll(){const all=[...Object.keys(BALL).filter(()=>S.deck.length<20),...Object.keys(MOD).filter(k=>S.mods[k]<MOD[k][3])];S.offers=all.sort(()=>Math.random()-.5).slice(0,4)}
const item=k=>BALL[k]||MOD[k];
function buy(i){const k=S.offers[i];if(!k||S.money<item(k)[2])return false;S.money-=item(k)[2];if(BALL[k])S.deck.push(k);else S.mods[k]++;S.offers[i]=null;play('chips',{g:.6});return true}
function shop(msg=''){keepRun();show(`<div class="row"><h2>Чёрный ход</h2><span class="purse">${can('chip')}<b>${S.money}</b></span></div>${msg?`<p>${msg}</p>`:''}<div class="shop">${S.offers.map((k,i)=>k?`<button data-i="${i}" ${S.money<item(k)[2]?'disabled':''}>${can(k)}<strong>${item(k)[0]}</strong><span>${item(k)[1]}</span><b>${item(k)[2]} ${pl(item(k)[2],'жетон','жетона','жетонов')}</b></button>`:'<button disabled>Куплено</button>').join('')}</div>${upList().length?`<div><p class="sm">Прокачка карт${S.upg?'. На сегодня всё, приходи после следующего стола.':', один уровень за визит'}</p><div class="ups">${upList().sort((a,b)=>!!PAIR[b]-!!PAIR[a]||has(b)-has(a)).map(k=>`<button class="alt" data-u="${k}" ${S.upg||S.money<upCost(k)?'disabled':''}><span class="art" data-r="${CARDS[k][2]}">${cimg(k)}</span><span><strong>${CARDS[k][0]}</strong>${pips(has(k),CARDS[k][3])}<small>Ур. ${has(k)+1}: ${LVT[k]?LVT[k](has(k)+1):CARDS[k][1]}</small></span><b>${upCost(k)}</b></button>`).join('')}</div></div>`:''}${mine()}<div><p class="sm">Твои шары</p><div class="deck">${S.deck.map(k=>can(k).replace('<canvas',`<canvas ${chipA(k,BALL[k][0])}`)).join('')}</div></div><div class="row"><button class="alt" id="re" ${S.money<1?'disabled':''}>Другой товар за 1</button><button id="nx">Дальше</button></div><button class="alt" id="hw">Как играть</button>`);$('hw').onclick=()=>help(()=>shop());
 for(const b of $('card').querySelectorAll('[data-i]'))b.onclick=()=>{if(buy(+b.dataset.i))shop()};
 for(const b of $('card').querySelectorAll('[data-u]'))b.onclick=()=>{const k=b.dataset.u,z=upgrade(k);if(!z)return;play('card',{g:.7});goals();z===true?shop(`${CARDS[k][0]}: теперь ${has(k)}-й уровень. ${LVT[k]?LVT[k](has(k)):''}`):fusion(z)};
 $('re').onclick=()=>{S.money--;roll();shop()};$('nx').onclick=onward}
function over(){if(window.RATE)RATE.push();S.phase='over';const pd=evening();topOf(pd);const f=foe();show(`${bill(f.a,'Стол за хозяином')}<p class="quo">${f.n} забирает кий до завтра.</p><p class="ctr">Набрано <b>${fmt(S.score)}</b> из <b>${fmt(f.t)}</b>. Пройдено столов: <b>${S.round}</b>, рекорд: <b>${best}</b>.</p>${mine()}<div class="row"><span>В копилке</span>${purse()}</div><button id="go">Ещё вечер</button><button class="alt" id="ps">Афиша вечера</button><button class="alt" id="mm">Главный экран</button>`);later=null;$('mm').onclick=menu;$('go').onclick=()=>kits(over);$('ps').onclick=()=>poster(pd,over)}

/* ---------- рисование: линогравюра в две краски, третья (охра) только у огня и наград ---------- */
// сукно печатается своей краской: ровный тон и тёмный тон для цифр и рисунка
const FELT={green:['#c2281d','#981c13'],wine:['#7f1d40','#5e122d'],blue:['#1f5c80','#15435f'],chess:['#2f6f4e','#235a3e'],space:['#2c2644','#1d1930'],dark:['#251d19','#3b2f29']};
const HEART=['.#.#.','#####','#####','.###.','..#..'],COIN=['.##.','####','####','.##.'];
function ray(x,y,dx,dy){let t=1e9,h=null,n=null;for(const b of balls){if(b.k=='cue')continue;const ox=b.x-x,oy=b.y-y,p=ox*dx+oy*dy;if(p<=0)continue;const q=ox*ox+oy*oy-p*p,s=(b.r+R)**2;if(q<s){const u=p-Math.sqrt(s-q);if(u<t&&u>-2){t=Math.max(0,u);h=b}}}
 const w=(u,a,b)=>{if(u>0&&u<t){t=u;h=null;n=[a,b]}};if(dx)w(((dx>0?W-R:R)-x)/dx,-1,1);if(dy)w(((dy>0?H-R:R)-y)/dy,1,-1);return{t,h,n}}
const GR=(()=>{
// случайность с зерном: рисунок стола одинаковый при каждой перерисовке
const seed=s=>()=>(s=s*16807%2147483647)/2147483647;
// неровный, вырезанный ножом контур
const cut=(c,q,pts,a)=>{c.beginPath();pts.forEach(([x,y],i)=>{const[u,v]=pts[(i+1)%pts.length],n=Math.max(1,Math.hypot(u-x,v-y)/36|0);for(let k=0;k<n;k++)c.lineTo(x+(u-x)*k/n+(q()-.5)*a,y+(v-y)*k/n+(q()-.5)*a)});c.closePath()};
const blob=(c,q,x,y,r,a,n=16)=>{const p=[];for(let i=0;i<n;i++){const t=i/n*6.2832,z=r+(q()-.5)*a;p.push([x+Math.cos(t)*z,y+Math.sin(t)*z])}c.beginPath();p.forEach((u,i)=>{const v=p[(i+1)%n],m=[(u[0]+v[0])/2,(u[1]+v[1])/2];if(!i)c.moveTo((p[n-1][0]+u[0])/2,(p[n-1][1]+u[1])/2);c.quadraticCurveTo(u[0],u[1],m[0],m[1])});c.closePath()};
const burstPath=(c,x,y,a,b,n,t=0)=>{c.beginPath();for(let i=0;i<n*2;i++){const r=i%2?b:a,u=t+i*Math.PI/n;c.lineTo(x+Math.cos(u)*r,y+Math.sin(u)*r)}c.closePath()};
const disc=(c,x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill()},hoop=(c,x,y,r,w,s)=>{c.strokeStyle=s;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,7);c.stroke()};
const crownP=(c,x,y,s,f)=>{c.fillStyle=f;c.beginPath();[[-10,7],[-12,-6],[-5,-1],[0,-9],[5,-1],[12,-6],[10,7]].forEach(([a,b])=>c.lineTo(x+a*s,y+b*s));c.closePath();c.fill()};
const heart=(c,x,y,z,q)=>{c.fillStyle=q;c.beginPath();c.moveTo(x,y+z);c.bezierCurveTo(x-z*2,y-z*.3,x-z*.8,y-z*1.5,x,y-z*.4);c.bezierCurveTo(x+z*.8,y-z*1.5,x+z*2,y-z*.3,x,y+z);c.fill()};
const coin=(c,x,y,z)=>{disc(c,x,y,z,INK);disc(c,x,y,z*.84,OCH);hoop(c,x,y,z*.62,z*.09,INK);c.fillStyle=INK;c.fillRect(x-z*.11,y-z*.38,z*.22,z*.76)};
/* шар. Чётные номера светлые, нечётные чёрные: так они читаются и без цвета */
function ballArt(c,b,r,edge){const q=seed(b.k.length*977+COL.indexOf(b.c)*131+(r*10|0)+7),k=b.k,num=COL.indexOf(b.c)+1,skin=k=='cue'?P.on.ball:'';
 const cres=(col=INK)=>{c.strokeStyle=col;c.lineWidth=r*.17;c.lineCap='round';c.beginPath();c.arc(0,0,r*.72,.15,1.35);c.stroke()};
 if(k=='ghost'){c.globalAlpha=.82;disc(c,0,0,r,PAP);c.setLineDash([r*.42,r*.3]);hoop(c,0,0,r,r*.17,edge);c.setLineDash([]);disc(c,-r*.32,-r*.15,r*.17,INK);disc(c,r*.32,-r*.15,r*.17,INK);c.fillStyle=INK;c.beginPath();c.ellipse(0,r*.36,r*.17,r*.25,0,0,7);c.fill();c.globalAlpha=1;return}
 blob(c,q,0,0,r+r*.17,r*.08);c.fillStyle=edge;c.fill();
 if(k=='cue'){
  if(skin=='king'){disc(c,0,0,r,INK);hoop(c,0,0,r*.9,r*.14,PAP);crownP(c,0,r*.05,r*.058,OCH)}
  else if(skin=='gold'){disc(c,0,0,r,OCH);burstPath(c,0,0,r*.72,r*.26,5,-1.571);c.fillStyle=INK;c.fill()}
  else if(skin=='donut'){disc(c,0,0,r,PAP);disc(c,0,0,r*.86,INK);disc(c,0,0,r*.32,PAP);c.strokeStyle=PAP;c.lineWidth=r*.14;c.lineCap='round';for(let i=0;i<9;i++){const t=i*.698+.2,z=r*(i%2?.5:.68);c.beginPath();c.moveTo(Math.cos(t)*z,Math.sin(t)*z);c.lineTo(Math.cos(t+.24)*z,Math.sin(t+.24)*z);c.stroke()}}
  else if(skin=='eye'){disc(c,0,0,r,PAP);c.strokeStyle=RED;c.lineWidth=r*.09;c.beginPath();for(const t of[.5,1.9,3.4,5.1]){c.moveTo(Math.cos(t)*r*.95,Math.sin(t)*r*.95);c.lineTo(Math.cos(t+.2)*r*.76,Math.sin(t+.2)*r*.76);c.lineTo(Math.cos(t-.06)*r*.62,Math.sin(t-.06)*r*.62)}c.stroke();disc(c,0,0,r*.55,RED);disc(c,0,0,r*.33,INK);disc(c,-r*.13,-r*.15,r*.11,PAP)}
  else if(skin=='melon'){disc(c,0,0,r,PAP);c.save();c.beginPath();c.arc(0,0,r,0,7);c.clip();c.strokeStyle=INK;c.lineWidth=r*.24;for(const z of[-.72,-.24,.24,.72]){c.beginPath();c.moveTo(z*r*.5,-r*1.05);for(let i=1;i<=6;i++)c.lineTo(z*r*(1+.75*Math.sin(i/6*3.14)-.4)+(i%2?r*.07:-r*.07),-r*1.05+i*r*.35);c.stroke()}c.restore()}
  else{disc(c,0,0,r,PAP);cres()}return}
 if(k=='bomb'){if(b.used){disc(c,0,0,r,PAP);disc(c,0,0,r*.84,INK);c.strokeStyle=PAP;c.lineWidth=r*.2;c.beginPath();c.moveTo(-r*.35,-r*.35);c.lineTo(r*.35,r*.35);c.moveTo(r*.35,-r*.35);c.lineTo(-r*.35,r*.35);c.stroke();return}
  disc(c,0,0,r*1.05,INK);c.strokeStyle=PAP;c.lineCap='round';c.lineWidth=r*.2;c.beginPath();c.arc(0,0,r*.66,3.3,4.6);c.stroke();c.strokeStyle=edge;c.lineWidth=r*.26;c.beginPath();c.moveTo(r*.6,-r*.75);c.quadraticCurveTo(r*.95,-r*1.4,r*1.35,-r*1.15);c.stroke();burstPath(c,r*1.42,-r*1.16,r*.72,r*.27,8);c.fillStyle=OCH;c.fill();return}
 if(k=='doll'){disc(c,0,0,r,INK);hoop(c,0,0,r*.9,r*.12,PAP);c.fillStyle=PAP;c.beginPath();c.ellipse(0,-r*.06,r*.52,r*.56,0,0,7);c.fill();c.fillStyle=INK;c.beginPath();c.ellipse(0,-r*.5,r*.44,r*.24,0,0,7);c.fill();disc(c,-r*.2,-r*.08,r*.09,INK);disc(c,r*.2,-r*.08,r*.09,INK);disc(c,-r*.3,r*.16,r*.12,RED);disc(c,r*.3,r*.16,r*.12,RED);c.strokeStyle=INK;c.lineWidth=r*.09;c.beginPath();c.arc(0,r*.1,r*.15,.3,2.84);c.stroke();return}
 if(k=='magnet'){disc(c,0,0,r,PAP);c.strokeStyle=INK;c.lineCap='butt';c.lineWidth=r*.34;c.beginPath();c.moveTo(-r*.42,r*.5);c.lineTo(-r*.42,-r*.05);c.arc(0,-r*.05,r*.42,Math.PI,0);c.lineTo(r*.42,r*.5);c.stroke();c.fillStyle=RED;c.fillRect(-r*.59,r*.28,r*.34,r*.26);c.fillRect(r*.25,r*.28,r*.34,r*.26);return}
 const solid=num%2;disc(c,0,0,r,solid?INK:PAP);if(solid){hoop(c,0,0,r*.9,r*.13,PAP);disc(c,0,0,r*.6,PAP)}else cres();
 if(r>7){c.fillStyle=INK;c.textAlign='center';c.textBaseline='middle';c.font=`700 ${r*1.12}px Oswald,"Arial Narrow",sans-serif`;c.fillText(num,0,r*.06)}}
let BS={},fontsOk=false;
function ball(c,b,alpha=1,z=0){z=z||sc;const edge=night?PAP:INK,id=[b.k,b.c,b.r,b.k=='cue'?P.on.ball:'',b.used?1:0,night,z.toFixed(2)].join();let s=BS[id];
 if(!s){s=BS[id]=document.createElement('canvas');const m=b.r*2.3;s.width=s.height=Math.ceil(m*2*z);const g=s.getContext('2d');g.setTransform(z,0,0,z,m*z,m*z);ballArt(g,b,b.r,edge)}
 const m=b.r*2.3;c.globalAlpha=alpha;c.drawImage(s,b.x-m,b.y-m,m*2,m*2);c.globalAlpha=1}
/* кий: чёрный, с светлой вставкой; скины меняют резьбу */
function stick(c,x0,y0,x1,y1,w,v,edge=INK){const L=Math.hypot(x1-x0,y1-y0),ux=(x1-x0)/L,uy=(y1-y0)/L,nx=-uy,ny=ux,hw=a=>w*(.5+.55*a/L),seg=(a,b,f,k=1)=>{b=Math.min(b,L);if(a>=b)return;c.fillStyle=f;c.beginPath();for(const[t,s]of[[a,1],[a,-1],[b,-1],[b,1]])c.lineTo(x0+ux*t+nx*hw(t)*s*k,y0+uy*t+ny*hw(t)*s*k);c.closePath();c.fill()};
 seg(-1.5,L,edge,1.35);if(edge!=INK)seg(0,L,INK,1.05);
 if(v=='candy'){for(let a=7;a<L-4;a+=16)seg(a,a+9,a%32<16?PAP:RED,.72)}
 else if(v=='bone'){seg(8,L-4,PAP,.72);for(let a=26;a<L-8;a+=24)seg(a,a+5,INK,.72)}
 else if(v=='laser'){seg(5,L-3,OCH,.62);for(let a=14;a<L-6;a+=12)seg(a,a+4,PAP,.3)}
 else{seg(9,L*.47,PAP,.62);seg(L*.52,L*.54,PAP,.72);seg(L*.57,L*.59,PAP,.72)}}
let sc=1,night=false;const RX=34,RT=36,RB=32,/* поля холста с запасом */FX=22,FT=28,FB=16,/* сколько из них занимает место на экране */bg=document.createElement('canvas');
// центры луз на рисунке
const PC=[[8,8,22],[W-8,8,22],[8,H-8,22],[W-8,H-8,22],[1,H/2,18.5],[W-1,H/2,18.5]];
const wx=()=>has('wide')?1+2*has('wide'):0,pr=i=>PC[i][2]+wx();
// широкие лузы растут внутрь стола, чтобы не вылезать за край экрана
const pc=i=>{const[x,y]=PC[i],e=wx();return[x+(x<W/2?e:-e),i>3?y:y+(y<H/2?e:-e)]};
const cloth=()=>FELT[foe().b=='dark'?'dark':P.on.felt]||FELT.green;
function paint(){const box=$('tb'),w=box.clientWidth,h=box.clientHeight,k=Math.min(w/(W+FX*2),h/(H+FT+FB)),d=Math.min(3,window.devicePixelRatio||1);if(k<=0)return;
 cv.style.width=(W+RX*2)*k+'px';cv.style.height=(H+RT+RB)*k+'px';cv.style.margin=`${(FT-RT)*k}px ${(FX-RX)*k}px ${(FB-RB)*k}px`;if(Math.abs(sc-k*d)>.001)BS={};sc=k*d;cv.width=bg.width=(W+RX*2)*sc|0;cv.height=bg.height=(H+RT+RB)*sc|0;
 const c=bg.getContext('2d'),q=seed(77),f=foe(),F=P.on.felt,dk=f.b=='dark',[T,D]=cloth();night=dk||F=='space';c.setTransform(sc,0,0,sc,RX*sc,RT*sc);c.clearRect(-RX,-RT,W+RX*2,H+RT+RB);
 // борт и сукно
 cut(c,q,[[-9,-FT+2],[W+9,-FT+2],[W+9,H+9],[-9,H+9]],1.8);c.fillStyle=INK;c.fill();
 cut(c,q,[[0,0],[W,0],[W,H],[0,H]],1.6);c.fillStyle=T;c.fill();if(night){c.strokeStyle=PAP;c.lineWidth=1.6;c.stroke()}
 c.save();c.beginPath();c.rect(0,0,W,H);c.clip();
 if(F=='chess'&&!dk){c.fillStyle=D;c.globalAlpha=.55;for(let x=0;x<9;x++)for(let y=0;y<15;y++)if((x+y)%2)c.fillRect(x*40,y*40,40,40);c.globalAlpha=1}
 if(F=='space'&&!dk)for(let i=0;i<64;i++){const x=i*i*37%W,y=i*i*53%H;c.fillStyle=i%9?PAP:OCH;if(i%5)disc(c,x,y,.7+(i%3)*.35,c.fillStyle);else{burstPath(c,x,y,4.2,1.1,4);c.fill()}}
 // следы резца по краям
 c.fillStyle=INK;for(let i=0;i<130;i++){const s=q()*4|0,t=q(),l=4+q()*(i%7?12:26),a=(q()-.5)*4,b=1.2+q()*1.6,v=s<2,L=v?H:W,p=16+t*(L-32),e=s%2?(v?W:H)+1:-1,z=s%2?-1:1;c.beginPath();if(v){c.moveTo(e,p);c.lineTo(e+z*l,p+a);c.lineTo(e,p+b)}else{c.moveTo(p,e);c.lineTo(p+a,e+z*l);c.lineTo(p+b,e)}c.fill()}
 if(dk){c.strokeStyle=D;c.lineWidth=1.5;for(let i=-H;i<W;i+=13){c.beginPath();c.moveTo(i+(q()-.5)*4,0);c.lineTo(i+H,H);c.stroke()}}
 if(f.b=='tilt'){c.save();c.translate(W/2,H/2);c.rotate(S.tilt);c.fillStyle=D;for(const x of[-78,0,78]){c.beginPath();for(const[a,b]of[[-30,-74],[34,0],[-30,74],[0,0]])c.lineTo(x+a+(q()-.5)*3,b+(q()-.5)*3);c.closePath();c.fill()}c.restore()}
 c.restore();
 // борт-батут: светлая пружина вдоль борта
 const rail=(s,x,y,l,v)=>{if(SPR.indexOf(s)>=S.mods.spring)return;c.fillStyle=INK;v?c.fillRect(x,y,9,l):c.fillRect(x,y,l,9);c.strokeStyle=OCH;c.lineWidth=2.4;c.lineJoin='miter';c.beginPath();for(let a=3,i=0;a<l-1;a+=6,i++){const z=i%2?1.6:7.4;v?c.lineTo(x+z,y+a):c.lineTo(x+a,y+z)}c.stroke()};
 rail('l',-7,34,H/2-62,1);rail('l',-7,H/2+28,H/2-62,1);rail('r',W-2,34,H/2-62,1);rail('r',W-2,H/2+28,H/2-62,1);rail('t',34,-7,W-68);rail('b',34,H-2,W-68);
 // лузы
 PC.forEach((_,i)=>{const[x,y]=pc(i),r=pr(i),gun=CAN.indexOf(i)<S.mods.cannon,eat=eats(i);blob(c,q,x,y,r,1.6);c.fillStyle=INK;c.fill();
  if(eat){disc(c,x,y,r-1.5,RED);c.fillStyle=PAP;c.strokeStyle=INK;c.lineWidth=1.2;for(let a=0;a<10;a++){const t=a*.6283+.2,z=r-1;c.beginPath();c.moveTo(x+Math.cos(t-.27)*z,y+Math.sin(t-.27)*z);c.lineTo(x+Math.cos(t+.27)*z,y+Math.sin(t+.27)*z);c.lineTo(x+Math.cos(t)*(z-10),y+Math.sin(t)*(z-10));c.closePath();c.fill();c.stroke()}disc(c,x,y,r-11,INK)}
  else{blob(c,q,x,y,r-5.5,1);c.strokeStyle=gun?OCH:PAP;c.lineWidth=gun?2.6:1.8;c.stroke();if(gun){c.setLineDash([3,3.4]);hoop(c,x,y,r-10,2.6,OCH);c.setLineDash([])}}});
 // непропечатки краски
 if(IMG.speck){const z=700;c.save();c.globalAlpha=night?.35:.9;c.beginPath();c.rect(-9,-FT+2,W+18,H+FT+7);c.clip();c.drawImage(IMG.speck,-20,-FT,z,z);c.restore()}}
/* счёт напечатан на сукне под шарами: сверху очки, ниже множитель во весь стол */
let numW={};const fitF=(t,w,max)=>{const k=t+fontsOk;if(!numW[k]){if(Object.keys(numW).length>300)numW={};cx.font='700 100px Oswald,"Arial Narrow",sans-serif';numW[k]=cx.measureText(t).width/100||1}return Math.min(max,w/numW[k])};
const tone=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
let numTop=NB-160;
function score(){const l=S.phase=='roll'?fireLv(mult):0,t='×'+fmt(mult),z=fitF(t,W-44,212),win=S.phase=='roll'&&chips*mult+S.pot+S.score>=foe().t,col=tone(cloth()[1],night?PAP:INK,night?Math.min(.5,l*.1):l*.17);numTop=NB-z*.81;
 cx.textAlign='center';cx.textBaseline='alphabetic';const j=calm?0:Math.max(0,l-1)*.8;cx.save();cx.translate(W/2+rnd(-j,j),NB-z*.4+rnd(-j,j));const p=calm?0:punch;cx.scale(1+p*.13,1+p*.13);cx.rotate(p*-.03);cx.font=`700 ${z}px Oswald,"Arial Narrow",sans-serif`;if(l>3){cx.lineJoin='round';cx.lineWidth=9;cx.strokeStyle=INK;cx.strokeText(t,0,z*.405)}cx.fillStyle=l>3?PAP:col;cx.fillText(t,0,z*.405);cx.restore();
 if(chips>0){const s=fmt(chips),y=fitF(s,W-60,win?92:74);cx.textAlign='left';cx.font=`700 ${y}px Oswald,"Arial Narrow",sans-serif`;cx.fillStyle=win?OCH:col;if(win){cx.lineJoin='round';cx.lineWidth=6;cx.strokeStyle=INK;cx.strokeText(s,18,numTop-18)}cx.fillText(s,18,numTop-18)}}
// полоса над столом: правило хозяина, а сразу после удара — что получилось
let band='',bandN='',bandL=0;
function strip(){const on=bandL>0&&bandN,t=on?bandN:band;if(!t)return;if(on){cx.fillStyle=PAP;cx.fillRect(31,-FT+5,W-62,FT-10)}cx.textAlign='center';cx.textBaseline='middle';cx.font=`600 ${Math.min(14,fitF(t,W-(on?72:78),14))}px Oswald,"Arial Narrow",sans-serif`;cx.fillStyle=on?INK:PAP;cx.fillText(t,W/2,-FT/2+1)}
function guide(){const c=cue();if(!c)return;let x=c.x,y=c.y,dx=Math.cos(ang),dy=Math.sin(ang);cx.lineCap='butt';cx.strokeStyle=PAP;
 const sh=foe().b=='short'?foe().lv:0,far=has('aim');for(let i=0;i<2+far-(sh>0);i++){const r=ray(x,y,dx,dy);if(sh>1&&r.t>110){r.t=110;r.h=r.n=null}const ex=x+dx*r.t,ey=y+dy*r.t;cx.lineWidth=3;cx.setLineDash([11,7]);cx.beginPath();cx.moveTo(x+(i?0:dx*(R+6)),y+(i?0:dy*(R+6)));cx.lineTo(ex-(r.h?dx*(R+2):0),ey-(r.h?dy*(R+2):0));cx.stroke();cx.setLineDash([]);
  if(r.h){hoop(cx,ex,ey,R,2.6,PAP);const nx=(r.h.x-ex),ny=(r.h.y-ey),l=Math.hypot(nx,ny)||1,u=nx/l,v=ny/l,q=62+110*far;cx.lineWidth=3.2;cx.beginPath();cx.moveTo(r.h.x+u*(r.h.r+8),r.h.y+v*(r.h.r+8));cx.lineTo(r.h.x+u*q,r.h.y+v*q);cx.stroke();break}
  x=ex;y=ey;if(!r.n)break;dx*=r.n[0];dy*=r.n[1]}
 const d=R+6+pow*62,ux=Math.cos(ang),uy=Math.sin(ang),bx=c.x-ux*d,by=c.y-uy*d;stick(cx,bx,by,bx-ux*200,by-uy*200,7,P.on.cue,night?PAP:INK);
 cx.lineCap='butt';cx.lineWidth=7;cx.strokeStyle=INK;cx.beginPath();cx.arc(c.x,c.y,R+8,-1.57,-1.57+6.283*pow);cx.stroke();cx.lineWidth=3.6;cx.strokeStyle=pow>.8?OCH:PAP;cx.stroke()}
function draw(){cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);const q=calm?0:shake;cx.setTransform(sc,0,0,sc,(RX+rnd(-q,q)*.5)*sc,(RT+rnd(-q,q)*.5)*sc);cx.drawImage(bg,-RX,-RT,bg.width/sc,bg.height/sc);
 cx.save();cx.beginPath();cx.rect(1,1,W-2,H-2);cx.clip();cx.beginPath();cx.rect(-20,-40,W+40,H+80);if(fH>4)for(const i of[2,3,4,5]){const[x,y]=pc(i),r=pr(i);cx.moveTo(x+r,y);cx.arc(x,y,r,0,7)}cx.clip('evenodd');fireDraw();score();cx.restore();strip();
 const dark=foe().b=='dark',see=[75,48,0][foe().lv],c=cue(),now=calm?0:performance.now()/1000;
 if(S.hole>=0){const[x,y]=pc(S.hole);cx.lineWidth=3;for(const z of[0,.33,.66]){const k=1-(now/.9+z)%1;cx.globalAlpha=.8*(1-k)+.1;cx.strokeStyle=z?INK:PAP;cx.beginPath();cx.arc(x,y,18+140*k,now*6+z*9,now*6+z*9+4.4);cx.stroke()}cx.globalAlpha=1}
 for(const o of orders())if(o&&S.phase=='aim'){const[x,y]=pc(o.p),r=pr(o.p),b=o.b,m=o.id==1?PAP:OCH,z=calm?0:Math.sin(now*5)*1.3;burstPath(cx,x,y,r+7+z*.6,r+1.5,18,now*.25);cx.fillStyle=m;cx.fill();disc(cx,x,y,r,INK);
  cx.lineCap='butt';for(const[w,col]of[[7.4,INK],[4,m]]){cx.strokeStyle=col;cx.lineWidth=w;for(let a=0;a<4;a++){cx.beginPath();cx.arc(b.x,b.y,b.r+8+z,a*1.571+.3-(w>5?.05:0)+now*.4,a*1.571+1.27+(w>5?.05:0)+now*.4);cx.stroke()}}}
 for(const b of balls){let a=1;if(dark&&b.k!='cue'&&!b.ord)a=Math.max(b.glow,c&&Math.hypot(b.x-c.x,b.y-c.y)<see?.8:.09);
  if(b.mag>0){cx.lineWidth=2.4;cx.strokeStyle=PAP;for(const z of[0,.33,.66]){cx.globalAlpha=.6;cx.beginPath();cx.arc(b.x,b.y,20+150*((b.mag*1.6+z)%1),0,7);cx.stroke()}cx.globalAlpha=1}
  ball(cx,b,Math.min(1,a))}
 if(S.phase=='aim'&&(aim?aim.on:keys))guide();
 for(const p of sparks){cx.globalAlpha=Math.max(0,Math.min(1,p.l*1.5));if(p.g==HEART)heart(cx,p.x,p.y,5.5,p.c);else if(p.g)coin(cx,p.x,p.y,5.5);else{const z=1.6+3.4*p.l,t=p.x*.09+p.y*.07;cx.fillStyle=p.c;cx.beginPath();cx.moveTo(p.x+Math.cos(t)*z,p.y+Math.sin(t)*z);cx.lineTo(p.x+Math.cos(t+2.3)*z*.7,p.y+Math.sin(t+2.3)*z*.7);cx.lineTo(p.x+Math.cos(t+3.9)*z*.7,p.y+Math.sin(t+3.9)*z*.7);cx.fill()}}
 cx.textAlign='center';cx.textBaseline='middle';cx.lineJoin='round';
 for(const p of fx){cx.globalAlpha=Math.min(1,p.l*1.8);if(p.ring){const r=125*(1-p.l)+6;cx.globalAlpha=Math.min(1,p.l*1.3);burstPath(cx,p.x,p.y,r,r*.8,14,p.x);cx.strokeStyle=p.l>.6?OCH:PAP;cx.lineWidth=1+7*p.l;cx.stroke();continue}
  const bad=p.c==INK;cx.font=`700 ${p.s*(1+.35*Math.min(1,Math.max(0,p.l-.8)*5))}px Oswald,"Arial Narrow",sans-serif`;const hw=cx.measureText(p.t).width/2,x=Math.max(hw+3,Math.min(W-hw-3,p.x));cx.lineWidth=bad?6:5.5;cx.strokeStyle=bad?PAP:INK;cx.strokeText(p.t,x,p.y);cx.fillStyle=p.c;cx.fillText(p.t,x,p.y)}
 cx.globalAlpha=1}
/* значки в магазине и справке */
function icon(el,k){el.width=el.height=120;const c=el.getContext('2d');c.setTransform(1.25,0,0,1.25,0,0);c.clearRect(0,0,96,96);const n0=night;night=false;try{icon1(c,k)}finally{night=n0}}
function icon1(c,k){const at=(x,y,r,o,kk='plain')=>{c.save();c.translate(x,y);ballArt(c,{k:kk,c:COL[0],r,...o},r,INK);c.restore()},as=(t,v,f)=>{const q=P.on[t];P.on[t]=v;f();P.on[t]=q};
 if(BALL[k])return at(k=='bomb'?42:48,k=='bomb'?54:48,k=='bomb'?30:38,{},k);
 const[t,v]=k.split(':');
 if(v){if(t=='ball')as('ball',v,()=>at(48,48,38,{},'cue'));
  if(t=='felt'){const[T,D]=FELT[v],q=seed(5);cut(c,q,[[6,6],[90,6],[90,90],[6,90]],2);c.fillStyle=INK;c.fill();c.fillStyle=T;c.fillRect(14,14,68,68);if(v=='chess'){c.fillStyle=D;for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2)c.fillRect(14+i*17,14+j*17,17,17)}if(v=='space')for(let i=1;i<14;i++){c.fillStyle=i%5?PAP:OCH;burstPath(c,18+i*i*37%60,18+i*i*53%60,i%3?3:5,1.3,4);c.fill()}else{c.fillStyle=D;c.textAlign='center';c.textBaseline='middle';c.font='700 46px Oswald,sans-serif';c.fillText('×5',48,50)}}
  if(t=='cue')stick(c,80,16,12,84,11,v);
  if(t=='trail'){if(v=='none'){c.fillStyle=INK;c.fillRect(24,44,48,8)}else{for(let i=0;i<12;i++){disc(c,12+i*4,84-i*4+Math.sin(i*2)*5,4.6+i*.6,INK);disc(c,12+i*4,84-i*4+Math.sin(i*2)*5,3+i*.6,TRAIL[v][i%TRAIL[v].length])}as('ball','classic',()=>at(68,30,19,{},'cue'))}}
  if(t=='boom'){if(v=='hearts')heart(c,30,30,14,INK),heart(c,66,56,17,RED),heart(c,28,74,10,INK);else if(v=='coins')coin(c,30,30,17),coin(c,68,40,15),coin(c,44,72,18);else for(let i=0;i<24;i++){const a=i*.9,z=10+i*1.45;c.save();c.translate(48+Math.cos(a)*z,48+Math.sin(a)*z);c.rotate(a);c.fillStyle=INK;c.fillRect(-6,-5,12,10);c.fillStyle=BOOM[v][i%BOOM[v].length];c.fillRect(-4,-3,8,6);c.restore()}}
  return}
 if(k=='coin')return coin(c,48,48,40);
 if(k=='chip'){disc(c,48,48,41,INK);disc(c,48,48,37,RED);c.strokeStyle=PAP;c.lineWidth=11;c.setLineDash([14,14.4]);c.beginPath();c.arc(48,48,31,0,7);c.stroke();c.setLineDash([]);disc(c,48,48,18,INK);disc(c,48,48,14,PAP);return}
 c.lineWidth=7;c.lineCap='butt';c.lineJoin='miter';
 if(k=='spring'){c.fillStyle=INK;c.fillRect(6,6,24,84);c.strokeStyle=INK;c.beginPath();c.moveTo(36,12);for(let i=0;i<6;i++)c.lineTo(i%2?36:56,22+i*12);c.lineTo(36,90);c.stroke();c.strokeStyle=RED;c.beginPath();c.moveTo(62,48);c.lineTo(84,48);c.stroke();c.fillStyle=RED;c.beginPath();c.moveTo(76,32);c.lineTo(94,48);c.lineTo(76,64);c.fill()}
 if(k=='cannon'){disc(c,38,58,34,INK);hoop(c,38,58,26,4,PAP);c.setLineDash([6,6]);hoop(c,38,58,17,4,PAP);c.setLineDash([]);at(68,26,17,{c:COL[1]})}
 if(k=='oil'){c.fillStyle=INK;c.beginPath();c.moveTo(48,4);c.bezierCurveTo(104,72,74,92,48,92);c.bezierCurveTo(22,92,-8,72,48,4);c.fill();c.strokeStyle=PAP;c.lineWidth=6;c.lineCap='round';c.beginPath();c.arc(48,62,17,1.7,3);c.stroke()}
 if(k=='energy'){c.beginPath();for(const[x,y]of[[58,4],[16,54],[44,54],[34,94],[80,40],[52,40]])c.lineTo(x,y);c.closePath();c.fillStyle=RED;c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke()}
 if(k=='cue')stick(c,82,14,12,84,12,'wood')}

return{icon,paint,draw,say(t,n){band=t;if(n!==bandN){bandN=n;bandL=n?3.4:0}},tick(dt){if(bandL>0)bandL-=dt},redo(){fontsOk=true;BS={};paint()}}})();
const icon=(e,k)=>GR.icon(e,k),paint=()=>GR.paint(),draw=()=>GR.draw();
let last=0,acc=0,tt=0;const DT=1/240;
// после удара: очки × множитель пересчитываются в банк, потом таблички показывают старт следующего удара
function payStep(dt){if(payT<=0)return;if(S.phase!='aim'){payT=0;$('take').classList.remove('bump');return}payT-=dt;const b=$('take'),k=Math.min(1,Math.max(0,(1.15-payT)/.75));if(payB>payA&&S.pot==payB&&!held()){if($('tv'))$('tv').textContent=fmt(payA+(payB-payA)*(1-Math.pow(1-k,3)));b.classList.toggle('bump',k<1)}
 if(payT<=0){b.classList.remove('bump');chips=0;mult=startM();shown='';hud()}}
function frame(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;
 if(S.phase=='roll'&&$('ov').hidden){let few=0,top=0;for(const b of balls){const v=Math.hypot(b.vx,b.vy);few+=v>12;top=Math.max(top,v)}few=few<=2;const lazy=top<75&&!near&&!balls.some(b=>b.mag>0||b.fuse>0);if(stop>0&&!calm)stop-=dt;else acc+=dt*((slo=near&&few&&!calm)?.35:lazy?2.4:1);while(acc>DT&&S.phase=='roll'){acc-=DT;step(DT);if(!moving()){acc=0;endShot()}}live();
  const c=cue(),T=TRAIL[P.on.trail];if(T&&c&&Math.hypot(c.vx,c.vy)>50&&sparks.length<200)for(let i=0;i<2;i++)sparks.push({x:c.x+rnd(-7,7),y:c.y+rnd(-7,7),vx:rnd(-12,12),vy:rnd(-12,12),l:1,c:T[tt++%(T.length*3)/3|0]})}
 shake=Math.max(0,shake-dt*32);
 for(const p of fx){p.l-=dt*(p.s>40?.7:1.3);if(!p.ring&&!p.hold)p.y-=dt*32}fx=fx.filter(p=>p.l>0);
 for(const p of sparks){p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt*(p.g?1.1:2)}sparks=sparks.filter(p=>p.l>0);
 if(S.phase!='roll')slo=false;payStep(dt);musStep();GR.tick(dt);edgePow(dt);fireStep(dt);draw();requestAnimationFrame(frame)}

/* ---------- справка ---------- */
const li=(p,t,d)=>`<li>${p}<span><strong>${t}</strong><br>${d}</span></li>`;
const HELP={
goal:['Цель',()=>`<p>Обыграй хозяина стола: набери нужную сумму, пока не кончились удары.</p><ul class="how">${li(can('cue'),'Удар','Поставь палец в любое место экрана, оттяни от цели и отпусти. Чем дальше тянешь, тем сильнее. Упёрся в край экрана — подержи палец там, и сила дорастёт. Передумал — верни палец в кружок. Чувствительность меняется в меню, кнопка с тремя полосками. Там же можно начать новую игру.')}${li(can('coin'),'Забрать','Очки за удар лежат в банке. В счёт они идут, только когда нажмёшь «Забрать».')}${li(can('trail:fire'),'Рискнуть','Не забрал и бьёшь дальше? За каждый удар подряд с забитым шаром следующий начинается с множителем на 1 больше. Ничего не забил — множитель риска сгорает, а со второго стола и четверть банка. В каждом новом круге промах дороже.')}${li(can('ball:classic'),'Осторожно, биток','Белый шар в лузе сжигает весь банк. После последнего удара банк забирается сам.')}${li(can('chip'),'Награда','После победы выбираешь карту усиления. Жетоны тратишь у «Чёрного хода» в этом забеге. Монеты копишь на скины.')}<li>${vs(KITS.aim.i)}<span><strong>Кий на вечер</strong><br>Перед игрой выбираешь кий: у каждого своя сила и своя слабость. Новые открываются победами.</span></li><li>${vs(EV.dark.i)}<span><strong>Две двери</strong><br>После стола решаешь, к кому идти. За злым столом сумма больше и правило строже, зато карты только редкие и легендарные. А по дороге могут подойти с предложением.</span></li></ul>`],
pts:['Очки',()=>`<p>Счёт за удар = <b>очки × множитель</b>. Обе цифры напечатаны прямо на сукне. Чем больше множитель, тем сильнее он горит. Очки стали жёлтыми — этого удара хватит, чтобы выиграть стол.</p><ul class="pts">${[['Первые 2 шара за удар','+100 и ×2'],['Точный удар','ещё 5 шаров по ×2'],['Остальные шары','+100 и +10% к множителю'],['Заказ хозяина','×5'],['Трюк','от ×2 до ×5'],['Взрыв бомбы','+50'],['Пролёт сквозь призрака','+30'],['Стук шаров','+5'],['Отскок от борта','+15'],['Отскок от борта-батута','+1 к множителю'],['Шар в зубастой лузе','множитель ÷2, раз за удар']].map(([a,b])=>`<li><span>${a}</span><b>${b}</b></li>`).join('')}</ul><p>Стуки, отскоки и взрывы тратят энергию. Кончилась — шары быстро встают. Каждый забитый шар добавляет <b>14</b> энергии, так что реакцию надо кормить точными ударами.</p><p class="sm">Если шары стоят пирамидой, первый удар — разбой: энергии вдвое больше, но заказа и трюков нет.</p>`],
tr:['Трюки',()=>`<p><b>Точный удар</b> — шар, который задел биток, сразу упал в лузу, больше ни обо что не стукнувшись. От борта и передача тоже считаются, и заказ, если биток задел его первым. Точный удар зажигает цепочку: ещё 5 шаров умножают счёт и дают трюки. Без него так делают только первые два.</p><p>Трюки перемножаются. Заказ и «Чисто» вместе дают ×${TK['Заказ']()*TK['Чисто']()}.</p><ul class="pts">${[['Заказ. Подсвеченный шар в подсвеченную лузу'],['Чисто. Биток задел только этот шар, и тот сразу упал в лузу'],['Дуплет. Шар после удара битка отскочил от борта и упал'],['От борта. Биток сначала коснулся борта, потом забил'],['Передача. Первый шар толкнул второй, и второй упал'],['Пара. Два шара за удар'],['Хет-трик. Три шара за удар'],['Чистка. Пять шаров за удар'],['Король. Любой шар от борта, если есть карта «Король рикошета»']].map(([a])=>{const[n,d]=a.split('. '),b=TK[n]();return`<li><span><strong>${n}</strong><br>${d}</span><b>×${b}</b></li>`}).join('')}</ul>`],
cards:['Карты',()=>`<p>После каждого выигранного стола бери одну карту из трёх. Она работает до конца вечера, повторы складываются. У тебя: <b>${cardN()}</b>.</p><p><strong>Слияния.</strong> У парных карт три уровня. Бери такую карту снова или прокачивай её за жетоны у «Чёрного хода». Когда обе карты пары дойдут до третьего уровня, они сольются в суперкарту. Эффекты обеих сохранятся. За вечер можно собрать не больше трёх суперкарт, так что выбирай, какие.</p><div class="perks">${Object.keys(CARDS).sort((a,b)=>!!S.cards[b]-!!S.cards[a]||!!FUSE[b]-!!FUSE[a]||CARDS[a][2]-CARDS[b][2]).map(k=>perk(k,'div',has(k)?'data-own':'')).join('')}</div>`],
combo:['Комбо',()=>`<p>Предметы усиливают друг друга. Вот что работает вместе:</p><ul class="how">${li(can('doll'),'Матрёшка + луза-пушка','Осколков много, и каждый может залететь в лузу несколько раз. Каждый раз ×1,5.')}${li(can('magnet'),'Магнит + бомба','Магнит собирает толпу, бомба её расшвыривает.')}${li(can('spring'),'Борт-батут + масло','Шары долго не тормозят, а каждый отскок от батута даёт +1 к множителю.')}${li(can('cannon'),'Луза-пушка + риск','Пушка выстрелит и битком, так что банк уцелеет. Но не больше двух раз за удар.')}${li(can('energy'),'Много шаров + Вторая смена','Больше шаров долетит до луз, а каждый забитый снова кормит реакцию.')}</ul>`],
balls:['Шары',()=>`<ul class="how">${li(can('ball:classic'),'Биток','Им ты бьёшь. Забил шар или прошла секунда с небольшим — биток тормозит и тяжелеет, чтобы цепная реакция не утащила его в лузу. Но в начале удара он летит свободно, так что целься с умом.')}${Object.entries(BALL).map(([k,v])=>li(can(k),v[0],HB[k]||v[1])).join('')}</ul><p class="sm">Шары каждый раз стоят по-разному: у луз, цепочкой, вокруг бомбы, стеной, ромбом, крестом и ещё шестью способами. В новой игре расстановка всегда другая. Когда остаётся меньше двух, выставляется новая расстановка. Забил все до одного — получаешь 2 жетона, один раз за стол.</p>`],
table:['Стол',()=>`<p>Улучшения из «Чёрного хода» действуют до конца забега.</p><ul class="how">${Object.entries(MOD).map(([k,v])=>li(can(k),`${v[0]} · ${S.mods[k]} из ${v[3]}`,HM[k]||v[1])).join('')}</ul>`],
foes:['Хозяева',()=>`<ul class="how">${FOES.map(f=>li(face(f.a),f.n,f.r.map((x,i)=>x?(i?`<b>Круг ${i+1}.</b> `:'')+x:'Обычные правила.').join('<br>'))).join('')}</ul>${P.st.fuses>=6?`<ul class="how">${li(face('rat'),KING.n,KING.ir)}</ul>`:''}<p class="sm">${P.st.fuses>=6?'Хозяин подполья садится играть после шестого стола. Потом':'Собери все шесть суперкарт, и после шестого стола придёт хозяин подполья. А пока после шестого'} начинается второй круг: хозяева те же, но суммы намного больше, а правила строже.</p>`]};
const HB={plain:'Без сюрпризов: стучит, отскакивает и падает в лузы.',bomb:'От удара взрывается и расшвыривает соседей. +50 очков, один взрыв за удар.',magnet:'Если его задеть, почти секунду тянет к себе шары поблизости.',ghost:'Шары пролетают сквозь него, а он летит следом. +30 очков за пролёт.'};
const HM={cannon:'Луза стреляет шаром обратно, до двух раз за удар. Даже битком!'};
let hTab='goal';
function help(back){show(`<div class="row"><h2>Как играть</h2><button class="alt" id="x" aria-label="Закрыть справку">×</button></div><div class="tabs six">${Object.keys(HELP).map(k=>`<button class="${k==hTab?'':'alt'}" data-h="${k}" aria-pressed="${k==hTab}">${HELP[k][0]}</button>`).join('')}</div>${HELP[hTab][1]()}<button id="bk">Назад</button>`);
 for(const b of $('card').querySelectorAll('[data-h]'))b.onclick=()=>{hTab=b.dataset.h;help(back)};$('bk').onclick=$('x').onclick=back;$('card').querySelector(`[data-h=${hTab}]`).focus({preventScroll:true})}

/* ---------- настройки ---------- */
const SENS=[[.12,'Очень плавно','Для точных ударов. Прицел поворачивается еле-еле.'],[.28,'Плавно','Дрожь пальца почти не сбивает прицел.'],[.5,'Средне','Золотая середина.'],[.8,'Быстро','Прицел поворачивается почти вслед за пальцем.'],[1,'Без сглаживания','Прицел точно повторяет палец, как было раньше.']];
let sens=Math.max(0,Math.min(4,Math.round(+(store.get('luza.sens')??1))||0));
function sounds(back){show(`<div class="row"><h2>Звуки и музыка</h2><button class="alt" id="x" aria-label="Закрыть звуки">×</button></div><label for="mus">Музыка: <b id="mn"></b></label><input type="range" id="mus" min="0" max="100" step="5" value="${Math.round(musV*100)}"><label for="vol">Звуки: <b id="vn"></b></label><input type="range" id="vol" min="0" max="100" step="5" value="${mute?0:Math.round(vol*100)}"><p>Нажми на набор, чтобы послушать и выбрать.</p><div class="packs">${Object.entries(PACKS).map(([k,p])=>`<button data-p="${k}" class="pack${k==pack?' on':''}" aria-pressed="${k==pack}"><strong>${p.n}</strong><span>${p.d}</span></button>`).join('')}</div><p class="sm">Музыка сыграна на инструментах банка FluidR3 GM, автор Фрэнк Вен.</p><button id="bk">Назад</button>`);
 const z=$('mus'),zu=()=>{$('mn').textContent=+z.value?z.value+'%':'выключена'};zu();z.oninput=()=>{musV=z.value/100;store.set('luza.mus',musV);wake();if(mu5)mu5.vol.gain.setTargetAtTime(musV,ac.currentTime,.03);zu()};
 const i=$('vol'),up=()=>{$('vn').textContent=+i.value?i.value+'%':'без звука'};up();
 i.oninput=()=>{vol=i.value/100;mute=!vol;store.set('luza.vol',vol);store.set('luza.mute',mute?'1':'0');wake();setVol();up()};i.onchange=()=>play('trick',{g:.55});
 for(const b of $('card').querySelectorAll('[data-p]'))b.onclick=()=>{pack=b.dataset.p;store.set('luza.pack',pack);if(mute){mute=false;vol=vol||.8;store.set('luza.vol',vol);store.set('luza.mute','0');i.value=Math.round(vol*100);up()}wake();setVol();for(const q of $('card').querySelectorAll('[data-p]')){q.classList.toggle('on',q==b);q.setAttribute('aria-pressed',q==b)}demo()};
 $('bk').onclick=$('x').onclick=back}
function restart(){wake();aim=null;showPull();kits(()=>settings(go))}
function settings(back){show(`<div class="row"><h2>${back==go?'Перерыв':'Настройки'}</h2><button class="alt" id="x" aria-label="Закрыть">×</button></div>${back==go?mine()+'<button class="alt" id="hp">Как играть</button>':''}<label for="sens">Чувствительность прицела: <b id="sn"></b></label><input type="range" id="sens" min="0" max="4" step="1" value="${sens}"><p class="sm" id="sd" style="min-height:42px"></p>${back==go?'':'<p>Тянуть можно с любого места экрана. Тянешь назад — меняется сила. Ведёшь вбок — поворачивается кий. Быстрое движение вбок поворачивает его сразу далеко.</p>'}<button class="alt" id="snd"></button>${window.buzzBtn?window.buzzBtn():''}${back==go?'<button class="red" id="ng">Новая игра</button><button class="alt" id="mm">Главный экран</button>':''}<button id="bk">${back==go?'Вернуться к столу':'Назад'}</button>`);
 const i=$('sens'),up=()=>{sens=+i.value;$('sn').textContent=SENS[sens][1];$('sd').textContent=SENS[sens][2];i.setAttribute('aria-valuetext',SENS[sens][1])},sn=()=>{$('snd').textContent='Звуки и музыка'};
 up();sn();i.oninput=()=>{up();store.set('luza.sens',sens)};if($('hp'))$('hp').onclick=()=>help(()=>settings(back));$('snd').onclick=()=>sounds(()=>settings(back));
 // на первом столе терять нечего — начинаем сразу, дальше просим второе нажатие
 if($('mm'))$('mm').onclick=leave;if(window.buzzWire)window.buzzWire();const ng=$('ng');if(ng)ng.onclick=()=>{if(S.round&&!ng.dataset.sure){ng.dataset.sure=1;ng.textContent='Точно? Карты и жетоны сгорят';return}restart()};$('bk').onclick=$('x').onclick=back}
{const o=$('ov'),at=e=>e.target.closest&&e.target.closest('[data-tip]');let touch=false;
 o.addEventListener('pointerover',e=>{if(e.pointerType=='touch')return;const t=at(e);t?tipOn(t):tipOff()});o.addEventListener('pointerleave',e=>{if(e.pointerType!='touch')tipOff()});
 o.addEventListener('pointerdown',e=>{touch=e.pointerType=='touch'},true);
 o.addEventListener('click',e=>{const t=at(e);if(t&&!(touch&&t==tipEl))tipOn(t);else tipOff()});
 o.addEventListener('keydown',e=>{const t=at(e);if(t&&(e.key=='Enter'||e.key==' ')){e.preventDefault();t==tipEl?tipOff():tipOn(t)}else if(e.key=='Escape'||e.key=='Tab')tipOff()});
 o.addEventListener('scroll',()=>{if(tipEl&&Math.abs(tipEl.getBoundingClientRect().top-tipY)>4)tipOff()},{passive:true});addEventListener('resize',tipOff)}
$('st').onclick=()=>{if(S.phase=='aim'||S.phase=='roll'){aim=null;showPull();settings(go)}};

/* ---------- управление ---------- */
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// Сдвиг пальца делим на «вдоль кия» (сила) и «поперёк» (поворот). Пока палец в основном тянет назад, боковая дрожь гасится.
function drag(e){if(!aim)return;const dx=aim.x-e.clientX,dy=aim.y-e.clientY,l=Math.hypot(dx,dy),was=aim.on;aim.on=l>14;aim.cx=e.clientX;aim.cy=e.clientY;aim.edge=e.clientX<10||e.clientX>innerWidth-10||e.clientY<10||e.clientY>innerHeight-10;if(!aim.on)return showPull();
 const T=Math.atan2(dy,dx),now=e.timeStamp,k=SENS[sens][0];aim.base=.12+(l-14)/130;pow=Math.min(1,aim.base+aim.ex);
 if(!was||l<26||k==1)ang=T;
 else{const d=wrap(T-aim.t),side=Math.abs(d)*l,pull=Math.abs(l-aim.l);aim.s=aim.s*.75+side;aim.p=aim.p*.75+pull;
  const turn=aim.s/(aim.s+aim.p+.01),gate=Math.min(1,Math.max(0,(turn-.3)/.4)),v=side/Math.max(4,now-aim.n),fast=Math.min(1,Math.max(0,(v-.45)/.9));
  ang+=d*gate*(k+(1-k)*fast)}
 aim.t=T;aim.l=l;aim.n=now;showPull()}
// палец упёрся в край экрана — сила продолжает расти, пока он там; отвёл от края — вернулась к обычной
function edgePow(dt){if(!aim||!aim.on)return;const was=aim.ex;aim.ex=aim.edge?Math.min(1,aim.ex+dt*.8):Math.max(0,aim.ex-dt*2.5);if(aim.ex!=was){pow=Math.min(1,aim.base+aim.ex);showPull()}}
// кружок там, где палец начал, и линия к пальцу: видно, что шар трогать не нужно
function showPull(){const p=$('pull');if(!aim||S.phase!='aim'){p.hidden=true;return}p.hidden=false;const dx=aim.cx-aim.x,dy=aim.cy-aim.y;p.style.transform=`translate(${aim.x}px,${aim.y}px)`;p.style.setProperty('--c',aim.on&&pow>.8?OCH:PAP);const l=p.lastElementChild;l.style.width=Math.max(0,Math.hypot(dx,dy)-22)+'px';l.style.transform=`rotate(${Math.atan2(dy,dx)}rad) translate(22px,-50%)`}

const app=$('app');
app.addEventListener('pointerdown',e=>{if(S.phase!='aim'||aim||e.button||e.target.closest('button'))return;e.preventDefault();wake();keys=false;cv.focus({preventScroll:true});aim={x:e.clientX,y:e.clientY,cx:e.clientX,cy:e.clientY,id:e.pointerId,on:false,t:0,l:0,n:0,s:0,p:0,ex:0,base:0,edge:false};try{app.setPointerCapture(e.pointerId)}catch(_){}showPull()});
app.addEventListener('pointermove',e=>{if(aim&&e.pointerId==aim.id)drag(e)});
app.addEventListener('pointerup',e=>{if(!aim||e.pointerId!=aim.id)return;const a=aim;aim=null;showPull();if(a.on)shoot(ang,pow)});
app.addEventListener('pointercancel',e=>{if(aim&&e.pointerId==aim.id){aim=null;showPull()}});
cv.addEventListener('keydown',e=>{if(S.phase!='aim')return;const k=e.key,s=e.shiftKey?.005:.03;if(k=='ArrowLeft')ang-=s;else if(k=='ArrowRight')ang+=s;else if(k=='ArrowUp')pow=Math.min(1,pow+.05);else if(k=='ArrowDown')pow=Math.max(.12,pow-.05);else if(k==' '){e.preventDefault();wake();keys=false;return shoot(ang,pow)}else return;e.preventDefault();keys=true});
addEventListener('resize',()=>requestAnimationFrame(()=>{paint()}));document.addEventListener('visibilitychange',()=>{if(!document.hidden)requestAnimationFrame(()=>{paint()})});
const ro=new ResizeObserver(()=>{paint()});ro.observe($('tb'));
function start(){upd();if(!store.get('luza.profile'))save();let d=null;try{const v=store.get('luza.run');if(v&&v!='-')d=JSON.parse(v)}catch(e){}
 if(d&&d.deck&&d.v==3&&!['menu','over'].includes(d.phase)){S={...fresh(),...d};const ph=S.phase;S.shots=Math.min(S.shots,maxS());const u=S.used,q=S.rush;table();S.used=u;S.rush=q|0;hud();
  later=()=>{S.phase=ph;if(ph=='card'&&S.pick)cards();else if(ph=='shop'||ph=='event')hub();else if(ph=='path')path();else if(ph=='won')won();else if(ph=='intro')intro();else{S.used=u||(S.shots<maxS()?1:0);chips=0;mult=startM();S.phase='aim';if(S.shots<=0)S.shots=1;hud();go()}}}
 else{table();hud()}menu();requestAnimationFrame(frame);if(document.fonts)Promise.all(['700 40px Oswald','600 14px Oswald'].map(f=>document.fonts.load(f,'×0Аа'))).then(()=>GR.redo()).catch(()=>{})}
const hot=window.claude&&window.claude.hot;
load(pack);pics().then(()=>{if(hot&&hot.ready)hot.ready(start);else start()});
