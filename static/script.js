document.addEventListener('DOMContentLoaded', () => {
    // Top-Level DOM elements
    const modal = document.getElementById('name-modal');
    const nameInput = document.getElementById('player-name');
    const saveNameBtn = document.getElementById('save-name-btn');
    const displayName = document.getElementById('display-name');
    const pbDisplay = document.getElementById('personal-best');
    const switchUserBtn = document.getElementById('switch-user-btn');
    const nameError = document.getElementById('name-error');
    
    // Game Area DOM elements
    const gameArea = document.getElementById('game-area');
    const gameText = document.getElementById('game-text');
    const startBtn = document.getElementById('start-btn');
    
    // Result DOM elements
    const resultDisplay = document.getElementById('result-display');
    const resultTime = document.getElementById('result-time');
    const resultTag = document.getElementById('result-tag');
    const resultMsg = document.getElementById('result-msg');
    
    // Leaderboard DOM element
    const leaderboardList = document.getElementById('leaderboard-list');

    // Game variables
    let gameState = 'idle'; // idle | waiting | ready
    let timeoutId = null;
    let startTime = 0;
    let playerName = localStorage.getItem('reflexxName');
    let personalBest = localStorage.getItem('reaction_pb');

    // Initialization
    if (playerName) {
        modal.classList.add('hidden');
        displayName.textContent = playerName;
        if (personalBest) {
            pbDisplay.textContent = personalBest;
        }
        fetchLeaderboard();
    } else {
        nameInput.focus();
    }

    // Event Listeners for Name Modal
    saveNameBtn.addEventListener('click', () => {
        const name = nameInput.value.trim();
        if (name) {
            playerName = name;
            localStorage.setItem('reflexxName', name);
            displayName.textContent = name;
            modal.classList.add('hidden');
            if (nameError) nameError.classList.add('hidden');
            nameInput.classList.remove('shake');
            fetchLeaderboard();
        } else {
            if (nameError) nameError.classList.remove('hidden');
            nameInput.classList.remove('shake');
            void nameInput.offsetWidth; // trigger reflow
            nameInput.classList.add('shake');
        }
    });

    nameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') saveNameBtn.click();
    });

    if (switchUserBtn) {
        switchUserBtn.addEventListener('click', () => {
            localStorage.removeItem('reflexxName');
            localStorage.removeItem('reaction_pb');
            location.reload();
        });
    }

    // Game start events
    startBtn.addEventListener('click', startGame);

    // Desktop Mouse / Touch device events on Game Area Box
    gameArea.addEventListener('mousedown', handleInteraction);
    gameArea.addEventListener('touchstart', (e) => {
        e.preventDefault(); // Prevent duplicate mouse events firing
        handleInteraction();
    });

    function handleInteraction() {
        if (gameState === 'idle') {
            startGame();
        } else if (gameState === 'waiting') {
            clearTimeout(timeoutId);
            tooSoon();
        } else if (gameState === 'ready') {
            recordReaction();
        }
    }

    function startGame() {
        if (!playerName) {
            modal.classList.remove('hidden');
            return;
        }
        
        gameState = 'waiting';
        startBtn.disabled = true;
        resultDisplay.classList.add('hidden');
        
        gameArea.className = 'game-box ready';
        gameText.textContent = 'Wait for Green...';

        // Wait time: random between 2000ms (2s) and 5000ms (5s)
        const delay = Math.floor(Math.random() * 3000) + 2000;
        
        timeoutId = setTimeout(() => {
            if (gameState === 'waiting') {
                gameState = 'ready';
                gameArea.className = 'game-box go';
                gameText.textContent = 'CLICK NOW!';
                startTime = performance.now();
            }
        }, delay);
    }

    function tooSoon() {
        gameState = 'idle';
        startBtn.disabled = false;
        startBtn.textContent = 'Try Again';
        
        gameArea.className = 'game-box';
        gameText.textContent = 'Click "Start"';
        
        resultDisplay.classList.remove('hidden');
        resultTime.textContent = 'Wait ✋';
        
        resultTag.className = 'tag slow';
        resultTag.textContent = 'Too Soon';
        
        // Hinglish Alerts
        const messages = [
            "Too soon bro, control 😭", 
            "Focus kar!", 
            "Aaram se bhai, aaram se...", 
            "Jaldi ka kaam shaitan ka!"
        ];
        resultMsg.textContent = messages[Math.floor(Math.random() * messages.length)];
    }

    function recordReaction() {
        const endTime = performance.now();
        const reactionTime = Math.round(endTime - startTime);
        
        gameState = 'idle';
        startBtn.disabled = false;
        startBtn.textContent = 'Play Again';
        
        gameArea.className = 'game-box';
        gameText.textContent = 'Click "Start"';
        
        showResult(reactionTime);
        updatePersonalBest(reactionTime);
        submitScore(reactionTime);
    }

    function showResult(ms) {
        resultDisplay.classList.remove('hidden');
        resultTime.textContent = `${ms} ms`;
        
        let tagInfo = { class: '', text: '', msg: '' };
        
        if (ms < 180) {
            tagInfo = { class: 'insane', text: 'Insane', msg: 'Hacker hai bhai hacker! 🤯' };
        } else if (ms < 280) {
            tagInfo = { class: 'fast', text: 'Fast', msg: 'Cheetah ki chaal! 🐆' };
        } else if (ms < 400) {
            tagInfo = { class: 'average', text: 'Average', msg: 'Theek-thaak hai, can do better. 👍' };
        } else {
            tagInfo = { class: 'slow', text: 'Slow', msg: 'So gaya tha kya? 😴' };
        }
        
        resultTag.className = `tag ${tagInfo.class}`;
        resultTag.textContent = tagInfo.text;
        resultMsg.textContent = tagInfo.msg;
    }

    function updatePersonalBest(ms) {
        if (!personalBest || ms < parseInt(personalBest)) {
            personalBest = ms;
            localStorage.setItem('reaction_pb', ms);
            pbDisplay.textContent = ms;
        }
    }

    // Backend Interactions
    async function submitScore(ms) {
        try {
            await fetch('/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: playerName, time_ms: ms })
            });
            // Update leaderboard seamlessly using Fetch API
            fetchLeaderboard();
        } catch (err) {
            console.error('Failed to submit score', err);
        }
    }

    async function fetchLeaderboard() {
        try {
            const response = await fetch('/leaderboard');
            const data = await response.json();
            
            leaderboardList.innerHTML = '';
            
            if (data.length === 0) {
                leaderboardList.innerHTML = '<li><span class="name">No scores yet. Complete a game!</span></li>';
                return;
            }
            
            data.forEach((entry, index) => {
                const li = document.createElement('li');
                
                let medal = index + 1;
                let rankClass = '';
                let crownIcon = '';
                
                if (index === 0) {
                    medal = '1';
                    rankClass = 'rank-1';
                    crownIcon = '👑 ';
                } else if (index === 1) medal = '2';
                else if (index === 2) medal = '3';
                
                if (rankClass) li.className = rankClass;
                
                li.innerHTML = `
                    <span class="rank">${medal}</span>
                    <span class="name">${crownIcon}${escapeHTML(entry.name)}</span>
                    <span class="score mono">${entry.time_ms} ms</span>
                `;
                leaderboardList.appendChild(li);
            });
        } catch (err) {
            console.error('Failed to fetch leaderboard', err);
            leaderboardList.innerHTML = '<li>Failed to load.</li>';
        }
    }

    // XSS Prevention Utility
    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
});
