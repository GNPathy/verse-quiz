    let playerInitials = "";
    let totalScore = 0;
    let totalQuestionsSeen = 0;
    let qIndex = 0;
    let currentQuestionHints = [];
    let hintsUsedThisQuestion = 0;
    let fetchIdCounter = 0;
    let activeDeck = [];
    let localDB = null; 

    // Helper functions
    function drawPizzaBank(score, containerId, size = '28px') {
        const bank = document.getElementById(containerId);
        if(!bank) return;
        bank.innerHTML = "";
        let fullPizzas = Math.floor(score);
        let scoreRemainder = parseFloat((score % 1).toFixed(1));
        let remainingSlices = Math.round(scoreRemainder / 0.2); 
        
        for(let i=0; i<fullPizzas; i++) {
            let p = document.createElement('div');
            p.className = 'pizza-pie';
            p.style.setProperty('--eaten', '0%');
            p.style.width = size; p.style.height = size;
            bank.appendChild(p);
        }
        if (remainingSlices > 0) {
            let p = document.createElement('div');
            p.className = 'pizza-pie';
            let percentEaten = 100 - (remainingSlices * 20);
            p.style.setProperty('--eaten', `${percentEaten}%`);
            p.style.width = size; p.style.height = size;
            bank.appendChild(p);
        }
    } 

    function shuffleArray(array) {
        let currentIndex = array.length, randomIndex;
        while (currentIndex !== 0) {
            randomIndex = Math.floor(Math.random() * currentIndex);
            currentIndex--;
            [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
        }
        return array;
    }

    document.addEventListener('keydown', (e) => {
        if (document.getElementById('game-screen') && document.getElementById('game-screen').style.display === 'block') {
            if (['1', '2', '3', '4'].includes(e.key)) {
                const zone = document.getElementById('ans-zone');
                if(!zone) return;
                const btn = zone.children[parseInt(e.key) - 1];
                if (btn && btn.onclick) btn.click();
            }
        }
    });

    function getAccuracy() {
        if (totalQuestionsSeen === 0) return 0;
        return Math.round((totalScore / totalQuestionsSeen) * 100);
    }

    // Dynamic Lobby UI Builder based on VERSE_CONFIG
    function buildLobbyUI() {
        if (!document.getElementById('lobby')) {
            // Build the dynamic UI elements automatically around the <div id="app-root"></div>
            document.body.insertAdjacentHTML('afterbegin', `
                <div id="dynamic-bg" style="position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background-size: cover; background-position: center; z-index: -1; opacity: 0; transition: opacity 1s, background-image 1s;"></div>
                <h1>${VERSE_CONFIG.emoji} ${VERSE_CONFIG.name} ${VERSE_CONFIG.emoji}</h1>
                <p style="text-align: center; color: #64748b; margin-top: 5px; margin-bottom: 30px; font-size: 0.95rem; line-height: 1.5;">${VERSE_CONFIG.byline}</p>
                
                <div id="welcome-screen" class="glass-panel" style="display: block;">
                    <h2>Enter Player's Name</h2>
                    <input type="text" id="initials-input" class="initials-input" maxlength="12" placeholder="ALICE" oninput="this.value = this.value.toUpperCase()">
                    <br>
                    <button class="btn-main" onclick="startGame()">▶ Play Now</button>
                    <div style="margin-top: 40px;">
                        <h3>🏆 Top Explorers</h3>
                        <table class="high-scores">
                            <thead><tr><th style="text-align:left">Rank</th><th style="text-align:left">Player</th><th style="text-align:center">Accuracy</th><th style="text-align:right">Score</th></tr></thead>
                            <tbody id="high-scores-body"></tbody>
                        </table>
                    </div>
                </div>

                <div id="lobby" class="glass-panel">
                    <div class="top-bar">
                        <div><strong style="color:var(--text-dim)">P1:</strong> <span id="lobby-player" style="color:var(--accent)">---</span></div>
                        <div>
                            <strong style="color:var(--text-dim)">Difficulty: </strong>
                            <select id="difficulty-select" class="difficulty-select">
                                <option value="novice">🟢 Novice</option>
                                <option value="intermediate">🟡 Intermediate</option>
                                <option value="expert">🔴 Expert</option>
                            </select>
                        </div>
                        <div>
                            <strong style="color:var(--text-dim)">Score:</strong> <span id="lobby-score" style="color:var(--correct); font-size: 1.2rem; font-weight: bold;">0</span>
                            <span id="lobby-acc" style="color:var(--text-dim); font-size:0.9rem;">(0%)</span>
                        </div>
                    </div>

                    <div class="mode-row">
                        <button class="mode-btn" onclick="startGlobal()">
                            <span style="font-size: 2rem;">🌐</span>
                            Global Trivia
                        </button>
                        <button class="mode-btn" onclick="startVisual()">
                            <span style="font-size: 2rem;">🖼️</span>
                            Visual Challenge
                        </button>
                        <button class="mode-btn highlight" onclick="toggleCategories()">
                            <span style="font-size: 2rem;">📂</span>
                            Select Topic
                        </button>
                    </div>

                    <div class="grid" id="category-grid"></div>
                </div>

                <div id="game-screen" class="glass-panel">
                    <div class="meta-text" id="meta" style="display: flex; flex-direction: column; gap: 10px; align-items: stretch;">
                        <div style="display: flex; justify-content: space-between; align-items: center;">
                            <span>Q: <span id="live-q">1/5</span></span>
                            <button class="home-icon-btn" onclick="saveHighScoreAndEnd()">🔚 Exit to Home</button>
                        </div>
                        <div style="display: flex; justify-content: space-between; align-items: center; background: rgba(0,0,0,0.2); padding: 10px; border-radius: 12px; border: 1px solid var(--border);">
                            <div style="display: flex; align-items: center; gap: 10px;">
                                <span style="font-weight: bold; color: var(--correct); font-size: 1.1rem;">Score: <span id="live-score">0</span></span>
                                <span id="live-acc">(0%)</span>
                            </div>
                            <div id="live-pizza-bank" style="display: flex; gap: 5px; flex-wrap: wrap; justify-content: flex-end; max-width: 60%;"></div>
                        </div>
                    </div>
                    <div id="pizza-tracker" class="pizza-pie" style="--eaten: 0%; width: 90px; height: 90px; margin: 20px auto;"></div>
                    <h2 id="q-text" style="margin-top: 5px;">Loading...</h2>
                    <div id="hint-zone" style="margin-bottom: 15px; display: none; color: var(--text-light); text-shadow: 0 1px 3px black; font-size: 1.05rem; font-style: italic; background: rgba(30, 41, 59, 0.8); padding: 15px; border: 1px solid var(--accent); border-radius: 8px;"></div>
                    <button id="hint-btn" onclick="useHint()" style="background: rgba(15, 23, 42, 0.7); border: 1px solid var(--accent); color: var(--accent); padding: 8px 20px; border-radius: 8px; font-family: 'Outfit'; cursor: pointer; display: none; margin: 0 auto 20px auto; font-size: 0.95rem; font-weight: bold; transition: all 0.2s;">💡 Use Hint 1 (-0.2 pts)</button>
                    <div id="ans-zone"></div>
                </div>

                <div id="post-round-screen" class="glass-panel">
                    <h2>Round Complete!</h2>
                    <div id="pizza-bank" style="display: flex; justify-content: center; flex-wrap: wrap; gap: 8px; margin: 20px 0;"></div>
                    <h1 id="round-score-text" style="color: var(--correct)">Session Score: 0</h1>
                    <h3 id="round-pizza-text" style="color: var(--accent); margin-bottom: 5px;"></h3>
                    <h3 id="round-acc-text" style="color: var(--text-dim); margin-bottom: 30px;">Accuracy: 0%</h3>
                    <button class="btn-main" onclick="continuePlaying()" style="width: 100%; margin-bottom: 15px;">🔄 Keep Playing</button>
                    <button class="btn-main" onclick="saveHighScoreAndEnd()" style="width: 100%; background: #ef4444;">💾 Save Score & End Game</button>
                </div>
            `);

            // Build dynamic regional grid categories from VERSE_CONFIG
            let gridHtml = '';
            for (let [regionName, subCats] of Object.entries(VERSE_CONFIG.regions || {})) {
                gridHtml += `<div class="col"><h3>${regionName}</h3>`;
                subCats.forEach(cat => {
                    let btnLabel = VERSE_CONFIG.subCategoryLabels && VERSE_CONFIG.subCategoryLabels[cat] ? VERSE_CONFIG.subCategoryLabels[cat] : cat;
                    gridHtml += `<button class="sub-btn" onclick="startLocal('${regionName}', '${cat}')">${btnLabel}</button>`;
                });
                gridHtml += `</div>`;
            }
            document.getElementById('category-grid').innerHTML = gridHtml;
        }
    }

    window.onload = async () => {
        buildLobbyUI();
        renderHighScores();
        try {
            const res = await fetch('data/questions.json');
            if (res.ok) localDB = await res.json();
            else console.warn("Failed to load local DB via network.");
        } catch (e) {
            console.warn("Network error fetching local DB.", e);
        }
    };

    function renderHighScores() {
        let storageKey = VERSE_CONFIG.storageKey || 'defaultHighScores';
        let scores = JSON.parse(localStorage.getItem(storageKey) || '[]');
        const tbody = document.getElementById('high-scores-body');
        if(scores.length === 0) {
            tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; padding: 10px; color: #94a3b8">No scores recorded yet! Play a round to rank.</td></tr>`;
            return;
        }
        tbody.innerHTML = "";
        scores.forEach((s, i) => {
            const acc = s.accuracy !== undefined ? `${s.accuracy}%` : `N/A`;
            tbody.innerHTML += `<tr>
                <td style="padding: 10px">${i+1}</td>
                <td style="padding: 10px; font-weight:bold; color: var(--primary); letter-spacing: 2px;">${s.initials}</td>
                <td style="padding: 10px; text-align:center; color: var(--text-dim)">${acc}</td>
                <td style="padding: 10px; text-align:right; font-weight:bold">${Number(s.score).toFixed(1)}</td>
            </tr>`;
        });
    }

    function startGame() {
        const input = document.getElementById('initials-input').value.trim();
        if(input.length === 0) return alert("Please enter your name!");
        playerInitials = input;
        totalScore = 0;
        totalQuestionsSeen = 0;
        document.getElementById('welcome-screen').style.display = 'none';
        document.getElementById('lobby').style.display = 'block';
        updateLobbyHeaders();
    }

    function toggleCategories() {
        const grid = document.getElementById('category-grid');
        grid.style.display = grid.style.display === 'grid' ? 'none' : 'grid';
    }

    function updateLobbyHeaders() {
        document.getElementById('lobby-player').innerText = playerInitials;
        document.getElementById('lobby-score').innerText = +totalScore.toFixed(1);
        document.getElementById('lobby-acc').innerText = `(${getAccuracy()}%)`;
    }

    async function startLocal(region, category) {
        if(!localDB) return alert("Local Database failed. Use Global Trivia.");
        const difficulty = document.getElementById('difficulty-select').value;
        const pool = localDB[region]?.[category];
        if(!pool || pool.length === 0) return alert("Category zeroed out!");

        let filtered = pool.filter(q => q.difficulty === difficulty);
        if(filtered.length < 5) filtered = pool; 
        activeDeck = shuffleArray([...filtered]).slice(0, 5);
        startRound();
    }

    async function startGlobal() {
        if(VERSE_CONFIG.opentdbCategory === "local_random") {
            if(!localDB) return alert("Local Database failed. Cannot launch Global Trivia.");
            prepareGameScreen("Loading random fun trivia...");
            let allQ = [];
            Object.values(localDB).forEach(region => {
                Object.values(region).forEach(subCatArray => {
                     allQ.push(...subCatArray);
                });
            });
            activeDeck = shuffleArray([...allQ]).slice(0, 5);
            return startRound(false);
        }

        const diffMap = { novice: 'easy', intermediate: 'medium', expert: 'hard' };
        const apiDiff = diffMap[document.getElementById('difficulty-select').value];
        prepareGameScreen("Fetching global trivia...");

        try {
            let cat = VERSE_CONFIG.opentdbCategory;
            if (Array.isArray(cat)) {
                cat = cat[Math.floor(Math.random() * cat.length)];
            }
            const catStr = cat && cat !== "local_random" ? `&category=${cat}` : "";
            const res = await fetch(`https://opentdb.com/api.php?amount=15${catStr}&difficulty=${apiDiff}&type=multiple`);
            const data = await res.json();
            if(data.response_code !== 0 && (!data.results || data.results.length === 0)) throw new Error("API failed");

            const decodeHtml = (html) => {
                const txt = document.createElement("textarea"); txt.innerHTML = html; return txt.value;
            };

            const badWords = ["shot", "kill", "death", "murder", "gun", "blood", "die", "died", "weapon", "war", "suicide", "drug", "alcohol", "bomb", "attack", "dead", "deadly", "fatal", "crime", "violent", "prison"];
            const isSafe = (str) => !badWords.some(w => str.toLowerCase().includes(w));

            activeDeck = [];
            for (let i = 0; i < data.results.length && activeDeck.length < 5; i++) {
                const item = data.results[i];
                if (!isSafe(item.question) || !isSafe(item.correct_answer)) continue;
                
                const correctAnswer = decodeHtml(item.correct_answer);
                activeDeck.push({
                    q: decodeHtml(item.question),
                    a: correctAnswer,
                    c: [correctAnswer, ...item.incorrect_answers].map(decodeHtml)
                });
            }
            startRound(false);
        } catch(e) {
            abortFetch("Failed to fetch global trivia. Check internet.");
        }
    }

    async function startVisual() {
        const diff = document.getElementById('difficulty-select').value;

        if (VERSE_CONFIG.visualDB && VERSE_CONFIG.visualDB.length > 0) {
            // Priority 1: Use specific local offline visualDB if provided (FunVerse/History)
            prepareGameScreen("Loading visual challenges...");
            let pool = VERSE_CONFIG.visualDB;
            activeDeck = [];
            
            const shuffledPool = shuffleArray([...pool]);
            for (let i = 0; i < shuffledPool.length && activeDeck.length < 5; i++) {
                const target = shuffledPool[i];
                let imgUrl = target.img;
                
                if(!imgUrl) {
                    try {
                        const res = await fetch(`https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(target.a)}&prop=pageimages&pithumbsize=500&format=json&origin=*`);
                        const data = await res.json();
                        const pages = data.query.pages;
                        const page = pages[Object.keys(pages)[0]];
                        imgUrl = (page && page.thumbnail) ? page.thumbnail.source : null;
                    } catch(e) { console.log('Thumb fetch failed'); }
                    if(!imgUrl) continue;
                }

                let options = target.opt || target.c;
                if(!options) {
                    let eligibleDistractors = pool.filter(p => p.a !== target.a);
                    if (target.cat) {
                        const sameCat = eligibleDistractors.filter(p => p.cat === target.cat);
                        if (sameCat.length >= 3) eligibleDistractors = sameCat;
                    }
                    const distractors = shuffleArray([...eligibleDistractors]).slice(0, 3).map(p => p.a);
                    options = shuffleArray([target.a, ...distractors]);
                }

                activeDeck.push({
                    q: `<div style="font-size:1.2rem; margin-bottom:10px; color:var(--accent); font-weight:bold;">${target.isHistory ? "🗿 History's Mysteries" : ""}</div>
                        <div style="font-size:1rem; margin-bottom:12px;">${target.q || "Identify the following:"}</div>
                        <img src="${imgUrl}" class="flag-img" alt="Mystery Image" style="max-height:240px; object-fit:contain; border-radius:10px; box-shadow:0 4px 20px rgba(0,0,0,0.6);">`,
                    a: target.a,
                    c: options, 
                    isVisual: true
                });
            }
            if(activeDeck.length < 3) return abortFetch("Not enough valid visual challenges available. Check your internet connection.");
            startRound(false);
        } else if (VERSE_CONFIG.name.includes("Geo")) {
            // Priority 2: Legacy fallback to GeoVerse live RESTCountries (migrated to keyless countries.dev alternative)
            prepareGameScreen("Downloading global flags database...");
            try {
                const res = await fetch(`https://countries.dev/countries?fields=name,flags,population`);
                let countries = await res.json();
                countries.sort((a,b) => b.population - a.population);
                
                let pool = [];
                if(diff === 'novice') pool = countries.slice(0, 60); 
                else if(diff === 'intermediate') pool = countries.slice(60, 160); 
                else pool = countries.slice(140); 
                
                const getCountryName = (c) => (c.name && typeof c.name === 'object') ? c.name.common : c.name;
                
                activeDeck = [];
                for (let i = 0; i < 5; i++) {
                    const shuffled = shuffleArray([...pool]);
                    const options = shuffled.slice(0, 4);
                    const target = options[Math.floor(Math.random() * options.length)];
                    activeDeck.push({
                        q: `<div style="font-size:1.2rem; margin-bottom:10px;">Which country does this flag belong to?</div>
                            <img src="${target.flags.png}" class="flag-img" alt="Mystery Flag">`,
                        a: getCountryName(target),
                        c: options.map(getCountryName),
                        isVisual: true
                    });
                }
                startRound(false);
            } catch(e) {
                console.error("Flag fetch error:", e);
                abortFetch("Failed to fetch flag images. Check internet.");
            }
        } else {
             alert("Visual Challenges are not defined for this Verse.");
        }
    }

    async function fetchDynamicContext(answerKeyword, isVisualMode, currentFetchId) {
        document.getElementById('dynamic-bg').style.opacity = 0;
        let fetchKeyword = answerKeyword;
        if (!isNaN(answerKeyword)) {
             document.getElementById('hint-btn').style.display = 'none';
             const hz = document.getElementById('hint-zone');
             hz.style.display = 'block';
             hz.innerText = "No hints available for numerical questions!";
             return;
        }

        try {
            const imgRes = await fetch(`https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(fetchKeyword)}&prop=pageimages&format=json&pithumbsize=1200&origin=*`);
            const imgData = await imgRes.json();
            if (currentFetchId !== fetchIdCounter) return;
            const pages = imgData.query.pages;
            const pageId = Object.keys(pages)[0];
            if (pages[pageId] && pages[pageId].thumbnail) {
                const bg = document.getElementById('dynamic-bg');
                bg.style.backgroundImage = `url('${pages[pageId].thumbnail.source}')`;
                bg.style.opacity = 0.25; 
            }
        } catch(e) { console.log('Bg fetch failed', e); }

        const showNoHintMsg = () => {
             const hz = document.getElementById('hint-zone');
             hz.style.display = 'block';
             hz.innerText = "No hints available for this question!";
        };

        try {
             if(isVisualMode) throw new Error("Skip deep-dive hint on Visuals to prevent early spoilage");

            const txtRes = await fetch(`https://en.wikipedia.org/w/api.php?action=query&prop=extracts&exsentences=4&explaintext=1&titles=${encodeURIComponent(fetchKeyword)}&format=json&origin=*`);
            const txtData = await txtRes.json();
            if (currentFetchId !== fetchIdCounter) return;
            const pages = txtData.query.pages;
            const pageId = Object.keys(pages)[0];
            if (pages[pageId] && pages[pageId].extract) {
                let text = pages[pageId].extract;
                if (text.includes("may refer to:") || text.includes("may also refer to:")) return showNoHintMsg();
                text = text.split('\n==')[0].split('\n\n')[0];
                text = text.replace(/\s*\([^)]*\)/g, '');
                
                let censoredText = text;
                let answerWords = fetchKeyword.split(/[\s\-,]+/).filter(w => w.length > 3);
                answerWords.push(fetchKeyword);
                answerWords.forEach(word => {
                    let escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                    let stem = escaped.length >= 5 ? escaped.substring(0, 5) : escaped;
                    censoredText = censoredText.replace(new RegExp(stem + '[a-z]*', 'gi'), '____');
                });

                let sentences = censoredText
                    .split(/(?<=[a-z0-9])\.\s+(?=[A-Z])/)
                    .filter(s => s.trim().length > 15)
                    .map(s => s.trim().replace(/\.?$/, '.'));
                if (sentences.length > 0) {
                    currentQuestionHints = [];
                    if (sentences[0]) currentQuestionHints.push(sentences[0]);
                    if (sentences[1]) currentQuestionHints.push(sentences[1]);
                    
                    if (currentQuestionHints.length > 0) document.getElementById('hint-btn').style.display = 'block';
                    else showNoHintMsg();
                } else showNoHintMsg();
            } else showNoHintMsg();
        } catch(e) { 
            console.log('Hint fetch failed', e); 
            if (currentFetchId === fetchIdCounter) showNoHintMsg();
        }
    }

    function useHint() {
        if(hintsUsedThisQuestion >= 2 || hintsUsedThisQuestion >= currentQuestionHints.length) return;
        const hintZone = document.getElementById('hint-zone');
        hintZone.style.display = 'block';
        let newHintPara = document.createElement('div');
        newHintPara.style.marginBottom = "5px";
        newHintPara.innerText = "Hint " + (hintsUsedThisQuestion + 1) + ": " + currentQuestionHints[hintsUsedThisQuestion];
        hintZone.appendChild(newHintPara);
        
        hintsUsedThisQuestion++;
        document.getElementById('pizza-tracker').style.setProperty('--eaten', `${hintsUsedThisQuestion * 20}%`);
        
        if(hintsUsedThisQuestion >= Math.min(2, currentQuestionHints.length)) {
            document.getElementById('hint-btn').style.display = 'none';
        } else {
            document.getElementById('hint-btn').innerText = `💡 Use Hint 2 (-0.2 pts)`;
        }
    }

    function prepareGameScreen(msg) {
        document.getElementById('lobby').style.display = 'none';
        document.getElementById('game-screen').style.display = 'block';
        document.getElementById('q-text').innerText = msg;
        document.getElementById('ans-zone').innerHTML = "";
    }

    function abortFetch(err) {
        alert(err);
        document.getElementById('lobby').style.display = 'block';
        document.getElementById('game-screen').style.display = 'none';
    }

    function startRound(doPrepare = true) {
        qIndex = 0;
        if(doPrepare) prepareGameScreen("");
        document.getElementById('post-round-screen').style.display = 'none';
        document.getElementById('category-grid').style.display = 'none';
        showQuestion();
    }

    function forceNextQuestion() {
        qIndex++;
        showQuestion();
    }

    function showQuestion() {
        if (qIndex >= 5 || qIndex >= activeDeck.length) return endRound();
        
        const item = activeDeck[qIndex];
        totalQuestionsSeen++; 
        
        currentQuestionHints = [];
        hintsUsedThisQuestion = 0;
        document.getElementById('hint-zone').innerHTML = "";
        document.getElementById('hint-zone').style.display = "none";
        document.getElementById('hint-btn').style.display = "none";
        document.getElementById('hint-btn').innerText = `💡 Use Hint 1 (-0.2 pts)`;
        document.getElementById('dynamic-bg').style.opacity = 0;
        document.getElementById('pizza-tracker').style.setProperty('--eaten', '0%');
        
        fetchIdCounter++;
        fetchDynamicContext(item.a, item.isVisual, fetchIdCounter);
        
        document.getElementById('live-score').innerText = +totalScore.toFixed(1);
        let finishedAcc = (totalQuestionsSeen > 1) ? Math.round((totalScore / (totalQuestionsSeen - 1)) * 100) : 0;
        document.getElementById('live-acc').innerText = `(${finishedAcc}%)`;
        drawPizzaBank(totalScore, 'live-pizza-bank', '28px');
        document.getElementById('live-q').innerText = `${qIndex + 1}/${activeDeck.length}`;
        
        document.getElementById('q-text').innerHTML = item.q;
        
        const zone = document.getElementById('ans-zone');
        zone.innerHTML = "";
        
        const choices = shuffleArray([...item.c]);
        
        choices.forEach((val, i) => {
            const btn = document.createElement('button');
            btn.className = "ans-btn";
            btn.innerHTML = `<span style="opacity:0.5; margin-right:8px; font-weight:normal;">[${i+1}]</span> ${val}`;
            
            btn.onclick = function() {
                Array.from(zone.children).forEach(b => {
                    b.onclick = null;
                    b.style.opacity = "0.5";
                });
                this.style.opacity = "1";
                
                if(val === item.a) {
                    let pointsEarned = 1.0 - (hintsUsedThisQuestion * 0.2);
                    totalScore += pointsEarned;
                    
                    document.getElementById('live-score').innerText = +totalScore.toFixed(1);
                    drawPizzaBank(totalScore, 'live-pizza-bank', '28px');
                    
                    document.getElementById('hint-zone').style.display = 'none';
                    document.getElementById('hint-btn').style.display = 'none';
                    
                    this.style.background = "var(--correct)";
                    
                    const learnPanel = document.createElement('div');
                    learnPanel.style.marginTop = "25px";
                    learnPanel.style.padding = "25px";
                    learnPanel.style.borderRadius = "12px";
                    learnPanel.style.background = "rgba(15, 23, 42, 0.9)";
                    learnPanel.style.border = "3px solid var(--correct)";
                    learnPanel.style.animation = "fadeIn 0.5s ease-out";
                    
                    let searchQuery;
                    if(item.isVisual) {
                        searchQuery = `${item.a}`;
                    } else if (!isNaN(item.a) && String(item.a).trim() !== '') {
                        searchQuery = item.q.replace(/<[^>]*>?/gm, '').replace(/["?]/g, '').trim().substring(0, 80);
                    } else {
                        searchQuery = `${item.a} ${VERSE_CONFIG.searchSuffix || 'facts'}`;
                    }
                    
                    const safeSearchUrl = `https://kiddle.co/s.php?q=${encodeURIComponent(searchQuery)}`;

                    learnPanel.innerHTML = `
                        <h3 style="color: var(--correct); margin-top:0; font-size: 1.5rem;">✅ Spot on!</h3>
                        <p style="color: var(--text-light); margin-bottom: 25px; font-size: 1.1rem;">
                            You got it exactly right!<br>
                            Click below to discover amazing fast facts about <strong>${item.a}</strong>!
                        </p>
                        <div style="display:flex; gap:15px; justify-content:center; flex-wrap: wrap;">
                            <a href="${safeSearchUrl}" target="_blank" style="background:var(--primary); color:var(--bg-main); padding:15px 30px; text-decoration:none; border-radius:8px; font-weight:bold; font-size: 1.1rem; box-shadow: 0 4px 10px rgba(56, 189, 248, 0.4); transition: transform 0.2s;">
                                🧠 Know More!
                            </a>
                            <button onclick="forceNextQuestion()" style="background:#475569; color:white; border:none; padding:15px 30px; border-radius:8px; font-weight:bold; font-size: 1.1rem; cursor:pointer; font-family: 'Outfit';">
                                Move On ➡️
                            </button>
                        </div>
                    `;
                    zone.appendChild(learnPanel);

                } else {
                    this.style.background = "var(--wrong)";
                    document.getElementById('hint-zone').style.display = 'none';
                    document.getElementById('hint-btn').style.display = 'none';
                    
                    const learnPanel = document.createElement('div');
                    learnPanel.style.marginTop = "25px";
                    learnPanel.style.padding = "25px";
                    learnPanel.style.borderRadius = "12px";
                    learnPanel.style.background = "rgba(15, 23, 42, 0.9)";
                    learnPanel.style.border = "3px solid var(--accent)";
                    learnPanel.style.animation = "fadeIn 0.5s ease-out";
                    
                    let searchQuery;
                    if(item.isVisual) {
                        searchQuery = `${item.a}`; 
                    } else if (!isNaN(item.a) && String(item.a).trim() !== '') {
                        searchQuery = item.q.replace(/<[^>]*>?/gm, '').replace(/["?]/g, '').trim().substring(0, 80);
                    } else {
                        searchQuery = `${item.a} ${VERSE_CONFIG.searchSuffix || 'facts'}`;
                    }
                    
                    const safeSearchUrl = `https://kiddle.co/s.php?q=${encodeURIComponent(searchQuery)}`;

                    learnPanel.innerHTML = `
                        <h3 style="color: var(--accent); margin-top:0; font-size: 1.5rem;">❌ Not quite!</h3>
                        <p style="color: var(--text-light); margin-bottom: 25px; font-size: 1.1rem;">
                            Instead of just telling you the answer... we hid a hint for you!<br>
                            Click below to research what the real answer is!
                        </p>
                        <div style="display:flex; gap:15px; justify-content:center; flex-wrap: wrap;">
                            <a href="${safeSearchUrl}" target="_blank" style="background:var(--primary); color:var(--bg-main); padding:15px 30px; text-decoration:none; border-radius:8px; font-weight:bold; font-size: 1.1rem; box-shadow: 0 4px 10px rgba(56, 189, 248, 0.4); transition: transform 0.2s;">
                                🔍 Research It First!
                            </a>
                            <button onclick="forceNextQuestion()" style="background:#475569; color:white; border:none; padding:15px 30px; border-radius:8px; font-weight:bold; font-size: 1.1rem; cursor:pointer; font-family: 'Outfit';">
                                Move On ➡️
                            </button>
                        </div>
                    `;
                    zone.appendChild(learnPanel);
                }
            };
            zone.appendChild(btn);
        });
    }

    function endRound() {
        document.getElementById('game-screen').style.display = 'none';
        document.getElementById('dynamic-bg').style.opacity = 0;
        
        drawPizzaBank(totalScore, 'pizza-bank', '60px');
        let fullPizzas = Math.floor(totalScore);
        let scoreRemainder = parseFloat((totalScore % 1).toFixed(1));
        let remainingSlices = Math.round(scoreRemainder / 0.2); 

        document.getElementById('post-round-screen').style.display = 'block';
        document.getElementById('round-score-text').innerText = `Session Score: ${+totalScore.toFixed(1)}`;
        document.getElementById('round-pizza-text').innerHTML = `🎉 Yay! You banked a total of <strong>${fullPizzas} full pizza${fullPizzas !== 1 ? 's' : ''}</strong> and <strong>${remainingSlices} extra slice${remainingSlices !== 1 ? 's' : ''}</strong>! 🎉`;
        
        let safeAcc = (totalQuestionsSeen > 0) ? Math.round((totalScore / totalQuestionsSeen) * 100) : 0;
        document.getElementById('round-acc-text').innerText = `Accuracy: ${safeAcc}%`;
        
        updateLobbyHeaders(); 
        
        if (totalScore > 0 && typeof confetti === 'function') {
            confetti({
                particleCount: Math.floor(totalScore * 50),
                spread: 120,
                origin: { y: 0.6 }
            });
        }
    }

    function continuePlaying() {
        document.getElementById('post-round-screen').style.display = 'none';
        document.getElementById('lobby').style.display = 'block';
    }

    window.showAbout = async function() {
        try {
            const res = await fetch('about.md');
            if(!res.ok) throw new Error("No about section found.");
            const mdText = await res.text();
            
            let modal = document.createElement('div');
            modal.style.position = 'fixed'; modal.style.top = '0'; modal.style.left = '0'; modal.style.width = '100vw'; modal.style.height = '100vh'; modal.style.backgroundColor = 'rgba(15, 23, 42, 0.9)'; modal.style.zIndex = '9999'; modal.style.display = 'flex'; modal.style.justifyContent = 'center'; modal.style.alignItems = 'center'; modal.style.padding = '20px';
            
            let content = document.createElement('div');
            content.style.backgroundColor = '#1e293b'; content.style.borderRadius = '16px'; content.style.padding = '40px'; content.style.maxWidth = '800px'; content.style.maxHeight = '90vh'; content.style.overflowY = 'auto'; content.style.color = 'white'; content.style.border = '2px solid #334155'; content.style.lineHeight = '1.6'; content.style.boxShadow = '0 25px 50px -12px rgba(0, 0, 0, 0.5)';
            
            let parsedHtml = mdText
                .replace(/^### (.*$)/gim, '<h3 style="color:#38bdf8; margin-top:25px; margin-bottom:10px;">$1</h3>')
                .replace(/^## (.*$)/gim, '<h2 style="color:#e2e8f0; border-bottom: 1px solid #334155; padding-bottom: 5px;">$1</h2>')
                .replace(/^# (.*$)/gim, '<h1 style="color:#fcd34d; text-align:center; margin-bottom: 30px;">$1</h1>')
                .replace(/^\* \*\*(.*?)\*\*:(.*$)/gim, '<li style="margin-bottom:10px;"><strong>$1</strong>:$2</li>')
                .replace(/\*\*(.*?)\*\*/gim, '<strong style="color:#f8fafc;">$1</strong>')
                .replace(/\[(.*?)\]\((.*?)\)/gim, '<a href="$2" target="_blank" style="color:#38bdf8;">$1</a>')
                .replace(/\n\n/g, '<br><br>');
                
            content.innerHTML = `<button onclick="this.parentElement.parentElement.remove()" style="float:right; background:#ef4444; color:white; border:none; border-radius:8px; padding: 10px 15px; font-weight:bold; cursor:pointer; font-size: 1rem; transition: background 0.2s;" onmouseover="this.style.background='#b91c1c'" onmouseout="this.style.background='#ef4444'">Close</button>` + parsedHtml;
            modal.appendChild(content);
            document.body.appendChild(modal);
        } catch(e) {
            alert("This Verse doesn't have an About file yet!");
        }
    };

    function saveHighScoreAndEnd() {
        if(totalQuestionsSeen > 0) {
            let storageKey = VERSE_CONFIG.storageKey || 'defaultHighScores';
            let scores = JSON.parse(localStorage.getItem(storageKey) || '[]');
            scores.push({ initials: playerInitials, score: +(totalScore.toFixed(1)), accuracy: getAccuracy() });
            
            scores.sort((a,b) => {
                if (b.score === a.score) return b.accuracy - a.accuracy;
                return b.score - a.score;
            });
            scores = scores.slice(0, 5);
            localStorage.setItem(storageKey, JSON.stringify(scores));
        }
        location.reload(); 
    }
