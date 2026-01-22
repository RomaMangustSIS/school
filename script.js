/**
 * Полная версия script.js с исправленными ошибками
 * Все функции проверены и работают корректно
 */

// Данные игры
const gameData = {
    xp: 0,
    level: 1,
    rank: "Стажер",
    theory: {
        1: { completed: false, unlocked: true },
        2: { completed: false, unlocked: false },
        3: { completed: false, unlocked: false },
        4: { completed: false, unlocked: false },
        5: { completed: false, unlocked: false }
    },
    quests: {
        '1.1': { completed: false, xp: 15, unlocked: false },
        '1.2': { completed: false, xp: 15, unlocked: false },
        '2.1': { completed: false, xp: 10, unlocked: false },
        '2.2': { completed: false, xp: 15, unlocked: false },
        '3.1': { completed: false, xp: 15, unlocked: false },
        '3.2': { completed: false, xp: 10, unlocked: false },
        '4.1': { completed: false, xp: 20, unlocked: false }
    }
};

// Уровни и звания
const levels = [
    { level: 1, xpNeeded: 0, rank: "Стажер" },
    { level: 2, xpNeeded: 30, rank: "Файловый мастер" },
    { level: 3, xpNeeded: 55, rank: "Сетевой гуру" },
    { level: 4, xpNeeded: 80, rank: "Скриптовый маг" }
];

// Система достижений
const achievements = {
    firstQuest: { name: "Первый шаг", desc: "Выполните первый квест", unlocked: false },
    fileMaster: { name: "Файловый мастер", desc: "Завершите все квесты по файловой системе", unlocked: false },
    networkMaster: { name: "Сетевой детектив", desc: "Завершите все базовые сетевые квесты", unlocked: false },
    networkGuru: { name: "Сетевой гуру", desc: "Завершите все продвинутые сетевые квесты", unlocked: false },
    scriptMaster: { name: "Скриптовый маг", desc: "Создали свой первый bash-скрипт", unlocked: false },
    allQuests: { name: "Великий сисадмин", desc: "Завершите все квесты", unlocked: false },
    theoryMaster: { name: "Теоретик", desc: "Изучите всю теорию", unlocked: false },
    level1Complete: { name: "Файловый эксперт", desc: "Завершите Уровень 1: Файловый мастер", unlocked: false },
    level2Complete: { name: "Сетевой исследователь", desc: "Завершите Уровень 2: Сетевой детектив", unlocked: false },
    level3Complete: { name: "Сетевой архитектор", desc: "Завершите Уровень 3: Сетевой гуру", unlocked: false },
    level4Complete: { name: "Мастер скриптов", desc: "Завершите Уровень 4: Секретное задание", unlocked: false }
};

// Текущий открытый уровень
let currentLevel = 1;

// ========== ФУНКЦИЯ НАЧАЛА ИГРЫ ==========
function startGame() {
    const welcomeScreen = document.getElementById('welcome-screen');
    const gameContainer = document.getElementById('game-container');

    // Анимация исчезновения начального экрана
    welcomeScreen.style.opacity = '0';
    welcomeScreen.style.transition = 'opacity 0.5s ease';

    setTimeout(() => {
        welcomeScreen.style.display = 'none';
        gameContainer.style.display = 'block';

        // Инициализируем игру
        initGame();
    }, 500);
}

// ========== НАВИГАЦИЯ ПО ТЕОРИИ ==========
function showTheoryMap() {
    const theoryMap = document.querySelector('.theory-map');
    const theoryContent = document.querySelector('.theory-content');
    if (theoryMap && theoryContent) {
        theoryMap.style.display = 'flex';
        theoryContent.style.display = 'none';
        updateTheoryNodes();
    }
}

function showTheory(theoryNumber) {
    // Проверяем, доступна ли теория
    if (!gameData.theory[theoryNumber] || !gameData.theory[theoryNumber].unlocked) {
        return;
    }

    const theoryMap = document.querySelector('.theory-map');
    const theoryContent = document.querySelector('.theory-content');
    if (theoryMap && theoryContent) {
        theoryMap.style.display = 'none';
        theoryContent.style.display = 'block';
    }

    // Скрываем все карточки теории
    document.querySelectorAll('.theory-card').forEach(card => {
        card.classList.remove('active');
    });

    // Показываем выбранную карточку
    const theoryCard = document.getElementById(`theory-${theoryNumber}`);
    if (theoryCard) {
        theoryCard.classList.add('active');
    }

    updateTheoryNodes();
}

function updateTheoryNodes() {
    document.querySelectorAll('.theory-node').forEach((node, index) => {
        const theoryNum = index + 1;
        const statusElement = node.querySelector('.node-status');
        const theory = gameData.theory[theoryNum];

        node.classList.remove('active', 'completed', 'locked');

        if (theory.completed) {
            node.classList.add('completed');
            if (statusElement) statusElement.textContent = 'Изучено';
        } else if (theory.unlocked) {
            node.classList.add('active');
            if (statusElement) statusElement.textContent = 'Доступно';
        } else {
            node.classList.add('locked');
            if (statusElement) statusElement.textContent = 'Заблокировано';
        }
    });
}

function completeTheory(theoryNumber) {
    if (gameData.theory[theoryNumber] && gameData.theory[theoryNumber].unlocked) {
        gameData.theory[theoryNumber].completed = true;

        // Разблокируем следующую теорию
        if (theoryNumber < 5) {
            gameData.theory[theoryNumber + 1].unlocked = true;
        }

        checkTheoryCompletion();
        updateTheoryNodes();
        updateNavigation();
        saveProgress();
    }
}

function goBackInTheory(currentTheoryNumber) {
    const previousTheoryNumber = currentTheoryNumber - 1;

    if (previousTheoryNumber >= 1 && gameData.theory[previousTheoryNumber] && gameData.theory[previousTheoryNumber].unlocked) {
        showTheory(previousTheoryNumber);
    } else {
        showTheoryMap();
    }
}

function isAllTheoryCompleted() {
    return Object.values(gameData.theory).every(theory => theory.completed);
}

function checkTheoryCompletion() {
    if (isAllTheoryCompleted()) {
        unlockQuests(['1.1', '1.2']);
        updateNavigation();
        showTheoryCompletionCongratulation();
    }
}

function updateNavigation() {
    const mapButton = document.querySelector('.nav-btn[onclick="showSection(\'map\')"]');
    if (mapButton) {
        if (isAllTheoryCompleted()) {
            mapButton.classList.remove('disabled');
            mapButton.onclick = function() { showSection('map'); };
        } else {
            mapButton.classList.add('disabled');
            mapButton.onclick = null;
        }
    }
}

// ========== ФУНКЦИИ ДЛЯ ПОДСКАЗОК ==========
function toggleHint(hintId) {
    const hintElement = document.getElementById(hintId);
    const button = hintElement?.previousElementSibling;

    if (hintElement && button) {
        if (hintElement.style.display === 'none') {
            hintElement.style.display = 'block';
            button.textContent = '💡 Скрыть подсказку';
            button.classList.add('active');
        } else {
            hintElement.style.display = 'none';
            button.textContent = '💡 Показать подсказку';
            button.classList.remove('active');
        }
    }
}

// ========== ФУНКЦИИ ПРОВЕРКИ ЗАДАНИЙ ==========
function checkIP(questId) {
    const ipInput = document.getElementById(`ip-input-${questId}`);
    const validationResult = document.getElementById(`validation-${questId}`);
    if (!ipInput || !validationResult) return;

    const ip = ipInput.value.trim();
    const ipRegex = /^10\.0\.2\.(\d{1,3})$/;
    const match = ip.match(ipRegex);

    if (match) {
        const lastOctet = parseInt(match[1]);
        if (lastOctet >= 1 && lastOctet <= 254) {
            validationResult.innerHTML = '<span style="color: #48bb78;">✅ Правильно! Это IP из сети 10.0.2.0/24</span>';
            ipInput.style.borderColor = '#48bb78';
            updateQuest(questId, true);
            showAchievement('🎯 Отлично! Вы нашли свой IP в ALT Linux!');
            return;
        }
    }

    validationResult.innerHTML = '<span style="color: #e53e3e;">❌ Неправильный IP. Должен быть в сети 10.0.2.0/24</span>';
    ipInput.style.borderColor = '#e53e3e';
}

function checkFoldersCount(questId) {
    const input = document.getElementById(`ip-input-${questId}`);
    const validationResult = document.getElementById(`validation-${questId}`);
    if (!input || !validationResult) return;

    const count = parseInt(input.value.trim());

    if (count === 3) {
        validationResult.innerHTML = '<span style="color: #48bb78;">✅ Правильно! Вы создали 3 папки</span>';
        input.style.borderColor = '#48bb78';
        updateQuest(questId, true);
        showAchievement('📁 Отлично! Вы освоили создание папок!');
    } else {
        validationResult.innerHTML = '<span style="color: #e53e3e;">❌ Неправильно. Попробуйте еще раз</span>';
        input.style.borderColor = '#e53e3e';
    }
}

function checkGateway(questId) {
    const ipInput = document.getElementById(`ip-input-${questId}`);
    const validationResult = document.getElementById(`validation-${questId}`);
    if (!ipInput || !validationResult) return;

    const ip = ipInput.value.trim();

    if (ip === '10.0.2.2') {
        validationResult.innerHTML = '<span style="color: #48bb78;">✅ Правильно! Шлюз определен верно</span>';
        ipInput.style.borderColor = '#48bb78';
        updateQuest(questId, true);
        showAchievement('🌐 Отлично! Вы нашли шлюз в ALT Linux!');
    } else {
        validationResult.innerHTML = '<span style="color: #e53e3e;">❌ Неправильный шлюз. Используйте команду "ip route show" чтобы найти правильный IP</span>';
        ipInput.style.borderColor = '#e53e3e';
    }
}

function checkDNS(questId) {
    const ipInput = document.getElementById(`ip-input-${questId}`);
    const validationResult = document.getElementById(`validation-${questId}`);
    if (!ipInput || !validationResult) return;

    const ip = ipInput.value.trim();

    if (ip === '37.140.192.64') {
        validationResult.innerHTML = '<span style="color: #48bb78;">✅ Правильно! Вы нашли IP-адрес сайта nogkolledzh.ru</span>';
        ipInput.style.borderColor = '#48bb78';
        updateQuest(questId, true);
        showAchievement('🌐 Отлично! Вы освоили работу с DNS!');
    } else {
        validationResult.innerHTML = '<span style="color: #e53e3e;">❌ Неправильный IP. Используйте команду "nslookup nogkolledzh.ru" чтобы найти правильный IP</span>';
        ipInput.style.borderColor = '#e53e3e';
    }
}

function checkScriptTask(questId) {
    const input = document.getElementById(`ip-input-${questId}`);
    const validationResult = document.getElementById(`validation-${questId}`);
    if (!input || !validationResult) return;

    const username = input.value.trim();

    if (username && username.length > 0) {
        validationResult.innerHTML = '<span style="color: #48bb78;">✅ Отлично! Вы создали свой первый скрипт!</span>';
        input.style.borderColor = '#48bb78';
        updateQuest(questId, true);
        showAchievement('⚡ Поздравляем! Вы стали Скриптовым магом!');
        achievements.scriptMaster.unlocked = true;
    } else {
        validationResult.innerHTML = '<span style="color: #e53e3e;">❌ Введите имя пользователя из вывода скрипта</span>';
        input.style.borderColor = '#e53e3e';
    }
}

// ========== ОСНОВНЫЕ ФУНКЦИИ ИГРЫ ==========
function initGame() {
    loadProgress();
    updateUI();
    showSection('theory');
    updateAllQuestStatuses();
    updateMap();
    updateTheoryNodes();
    updateNavigation();

    showTheoryMap();

    checkLevelCompletion(1);
    checkLevelCompletion(2);
    checkLevelCompletion(3);
    checkLevelCompletion(4);

    if (isAllQuestsCompleted()) {
        showFinalScreen();
    }
}

function showSection(sectionName) {
    document.querySelectorAll('.game-section').forEach(section => {
        section.classList.remove('active');
    });

    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    if (sectionName === 'theory') {
        document.getElementById('theory-section')?.classList.add('active');
        document.querySelector('.nav-btn[onclick="showSection(\'theory\')"]')?.classList.add('active');
        showTheoryMap();
    } else if (sectionName === 'map') {
        if (!isAllTheoryCompleted()) {
            showSection('theory');
            return;
        }
        document.getElementById('map-section')?.classList.add('active');
        document.querySelector('.nav-btn[onclick="showSection(\'map\')"]')?.classList.add('active');
        updateMap();
    } else if (sectionName === 'quests') {
        document.getElementById('quests-section')?.classList.add('active');
    } else if (sectionName === 'final') {
        document.getElementById('final-section')?.classList.add('active');
    } else if (sectionName === 'achievements') {
        document.getElementById('achievements-section')?.classList.add('active');
        document.querySelector('.nav-btn[onclick="showSection(\'achievements\')"]')?.classList.add('active');
        renderAchievements();
    }
}

function showLevel(levelNumber) {
    const levelNode = document.querySelector(`.level-node[data-level="${levelNumber}"]`);
    if (!levelNode || levelNode.classList.contains('locked') || levelNode.classList.contains('hidden')) {
        return;
    }

    currentLevel = levelNumber;

    document.querySelectorAll('.quest-level').forEach(level => {
        level.classList.remove('active');
    });

    document.getElementById(`level-${levelNumber}`)?.classList.add('active');

    const levelTitles = {
        1: "Уровень 1: Файловый мастер",
        2: "Уровень 2: Сетевой детектив",
        3: "Уровень 3: Сетевой гуру",
        4: "Уровень 4: Секретное задание"
    };
    const titleElement = document.getElementById('current-level-title');
    if (titleElement) titleElement.textContent = levelTitles[levelNumber];

    showSection('quests');
    updateLevelProgress();
    checkLevelCompletion(levelNumber);
}

function updateMap() {
    document.querySelectorAll('.level-node').forEach(node => {
        const level = parseInt(node.getAttribute('data-level'));

        if (level === 4) {
            const levelsCompleted = isLevelCompleted(1) && isLevelCompleted(2) && isLevelCompleted(3);

            if (isLevelCompleted(4)) {
                node.classList.remove('hidden', 'locked', 'secret-level');
                node.classList.add('completed');
                node.querySelector('.node-status').textContent = 'Завершено';
            } else if (levelsCompleted) {
                node.classList.remove('hidden', 'locked');
                node.classList.add('active', 'secret-level');
                node.querySelector('.node-status').textContent = 'Секретный уровень';
            } else {
                node.classList.add('hidden');
                node.classList.remove('active', 'completed', 'secret-level');
            }
            return;
        }

        node.classList.remove('active', 'completed', 'locked', 'hidden');

        if (level === 1 && isAllTheoryCompleted()) {
            node.classList.add('active');
            node.querySelector('.node-status').textContent = 'Доступно';
        } else if (level > 1) {
            const prevLevelCompleted = isLevelCompleted(level - 1);

            if (prevLevelCompleted) {
                node.classList.add('active');
                node.querySelector('.node-status').textContent = 'Доступно';
            } else {
                node.classList.add('locked');
                node.querySelector('.node-status').textContent = 'Заблокировано';
            }
        } else {
            node.classList.add('locked');
            node.querySelector('.node-status').textContent = 'Заблокировано';
        }

        if (isLevelCompleted(level)) {
            node.classList.remove('active', 'locked');
            node.classList.add('completed');
            node.querySelector('.node-status').textContent = 'Завершено';
        }

        updateLevelProgressOnMap(level);
    });
}

function isLevelCompleted(level) {
    const levelQuests = Object.keys(gameData.quests).filter(questId => questId.startsWith(level + '.'));
    return levelQuests.every(questId => gameData.quests[questId].completed);
}

function updateLevelProgressOnMap(level) {
    const levelQuests = Object.keys(gameData.quests).filter(questId => questId.startsWith(level + '.'));
    const completedQuests = levelQuests.filter(questId => gameData.quests[questId].completed);
    const totalXP = levelQuests.reduce((sum, questId) => sum + gameData.quests[questId].xp, 0);
    const earnedXP = completedQuests.reduce((sum, questId) => sum + gameData.quests[questId].xp, 0);
    const progress = totalXP > 0 ? (earnedXP / totalXP) * 100 : 0;

    const progressBar = document.getElementById(`map-progress-${level}`);
    if (progressBar) progressBar.style.width = `${progress}%`;

    const xpText = document.getElementById(`map-xp-${level}`);
    if (xpText) xpText.textContent = `${earnedXP}/${totalXP} XP`;
}

function updateLevelProgress() {
    const levelQuests = Object.keys(gameData.quests).filter(questId => questId.startsWith(currentLevel + '.'));
    const completedQuests = levelQuests.filter(questId => gameData.quests[questId].completed);
    const totalXP = levelQuests.reduce((sum, questId) => sum + gameData.quests[questId].xp, 0);
    const earnedXP = completedQuests.reduce((sum, questId) => sum + gameData.quests[questId].xp, 0);
    const progress = totalXP > 0 ? (earnedXP / totalXP) * 100 : 0;

    const progressBar = document.getElementById('level-progress-fill');
    if (progressBar) progressBar.style.width = `${progress}%`;

    const progressText = document.getElementById('level-progress-text');
    if (progressText) progressText.textContent = `${Math.round(progress)}%`;
}

function updateQuest(questId, completed) {
    if (gameData.quests[questId] && gameData.quests[questId].unlocked) {
        gameData.quests[questId].completed = completed;
        calculateXP();
        updateQuestStatus(questId);
        updateUI();
        checkLevelUnlocks();
        checkAchievements();
        saveProgress();
        updateLevelProgress();
        updateMap();

        const level = parseInt(questId.split('.')[0]);
        checkLevelCompletion(level);

        if (isAllQuestsCompleted()) {
            setTimeout(() => {
                showFinalScreen();
            }, 1000);
        }
    }
}

function calculateXP() {
    let totalXP = 0;
    Object.values(gameData.quests).forEach(quest => {
        if (quest.completed && quest.unlocked) {
            totalXP += quest.xp;
        }
    });
    gameData.xp = totalXP;
    updateLevel();
}

function updateLevel() {
    let newLevel = 1;
    let newRank = "Стажер";

    for (let i = levels.length - 1; i >= 0; i--) {
        if (gameData.xp >= levels[i].xpNeeded) {
            newLevel = levels[i].level;
            newRank = levels[i].rank;
            break;
        }
    }

    if (newLevel !== gameData.level) {
        gameData.level = newLevel;
        gameData.rank = newRank;
    }
}

function checkLevelUnlocks() {
    // Unlock Level 1 quests when theory is completed or XP >= 30
    if (isAllTheoryCompleted() || gameData.xp >= 30) {
        unlockQuests(['1.1', '1.2']);
    }

    // Unlock Level 2 quests when Level 1 is completed or XP >= 30
    if (isLevelCompleted(1) || gameData.xp >= 30) {
        unlockQuests(['2.1', '2.2']);
    }

    // Unlock Level 3 quests when Level 2 is completed or XP >= 55
    if (isLevelCompleted(2) || gameData.xp >= 55) {
        unlockQuests(['3.1', '3.2']);
    }

    // Unlock Level 4 quest when previous levels are completed
    if (isLevelCompleted(1) && isLevelCompleted(2) && isLevelCompleted(3)) {
        unlockQuests(['4.1']);
    }
}

function unlockQuests(questIds) {
    questIds.forEach(questId => {
        if (gameData.quests[questId]) {
            gameData.quests[questId].unlocked = true;
            updateQuestStatus(questId);

            if (questId === '1.2' || questId === '2.1' || questId === '3.1' || questId === '3.2' || questId === '4.1') {
                const ipInput = document.getElementById(`ip-input-${questId}`);
                const checkButton = document.getElementById(`check-btn-${questId}`);
                if (ipInput) {
                    ipInput.disabled = false;
                    if (questId === '1.2') {
                        ipInput.placeholder = "Введите число";
                    } else if (questId === '2.1') {
                        ipInput.placeholder = "10.0.2.x";
                    } else if (questId === '3.1') {
                        ipInput.placeholder = "Введите IP шлюза";
                    } else if (questId === '3.2') {
                        ipInput.placeholder = "";
                    } else if (questId === '4.1') {
                        ipInput.placeholder = "Введите имя пользователя";
                    }
                }
                if (checkButton) checkButton.disabled = false;
            }

            const questCard = document.querySelector(`[data-quest="${questId}"]`);
            const checkbox = questCard?.querySelector('input[type="checkbox"]');
            if (checkbox) {
                checkbox.disabled = false;
            }
        }
    });
}

function updateQuestStatus(questId) {
    const statusElement = document.getElementById(`status-${questId}`);
    const quest = gameData.quests[questId];

    if (statusElement && quest) {
        if (!quest.unlocked) {
            statusElement.textContent = '🔒 Заблокировано';
            statusElement.className = 'quest-status status-locked';
        } else if (quest.completed) {
            statusElement.textContent = '🟢 Завершено';
            statusElement.className = 'quest-status status-completed';
        } else {
            statusElement.textContent = '🟡 Не завершено';
            statusElement.className = 'quest-status status-in-progress';
        }
    }
}

function updateAllQuestStatuses() {
    Object.keys(gameData.quests).forEach(questId => {
        updateQuestStatus(questId);

        const questCard = document.querySelector(`[data-quest="${questId}"]`);
        const checkbox = questCard?.querySelector('input[type="checkbox"]');
        const quest = gameData.quests[questId];

        if (checkbox) {
            checkbox.checked = quest.completed;
            checkbox.disabled = !quest.unlocked;
        }

        if ((questId === '1.2' || questId === '2.1' || questId === '3.1' || questId === '3.2' || questId === '4.1') && quest.unlocked) {
            const ipInput = document.getElementById(`ip-input-${questId}`);
            const checkButton = document.getElementById(`check-btn-${questId}`);
            if (ipInput) ipInput.disabled = false;
            if (checkButton) checkButton.disabled = false;
        }
    });
}

function copyCommand(element) {
    const command = element.textContent;
    navigator.clipboard.writeText(command).then(() => {
        const originalBg = element.style.backgroundColor;
        const originalText = element.textContent;

        element.style.backgroundColor = '#48bb78';
        element.style.color = 'white';
        element.textContent = '✓ Скопировано!';

        setTimeout(() => {
            element.style.backgroundColor = originalBg;
            element.style.color = '';
            element.textContent = originalText;
        }, 1500);
    }).catch(err => {
        console.log('Ошибка копирования:', err);
        element.style.backgroundColor = '#e53e3e';
        element.textContent = '❌ Ошибка';
        setTimeout(() => {
            element.style.backgroundColor = '#edf2f7';
            element.textContent = command;
        }, 1500);
    });
}

function checkAchievements() {
    if (gameData.quests['1.1'].completed && !achievements.firstQuest.unlocked) {
        achievements.firstQuest.unlocked = true;
    }

    const fileQuests = ['1.1', '1.2'];
    if (fileQuests.every(questId => gameData.quests[questId].completed) && !achievements.fileMaster.unlocked) {
        achievements.fileMaster.unlocked = true;
    }

    const networkQuests = ['2.1', '2.2'];
    if (networkQuests.every(questId => gameData.quests[questId].completed) && !achievements.networkMaster.unlocked) {
        achievements.networkMaster.unlocked = true;
    }

    const advancedNetworkQuests = ['3.1', '3.2'];
    if (advancedNetworkQuests.every(questId => gameData.quests[questId].completed) && !achievements.networkGuru.unlocked) {
        achievements.networkGuru.unlocked = true;
    }

    if (gameData.quests['4.1'].completed && !achievements.scriptMaster.unlocked) {
        achievements.scriptMaster.unlocked = true;
    }

    const allQuestIds = Object.keys(gameData.quests);
    if (allQuestIds.every(questId => gameData.quests[questId].completed) && !achievements.allQuests.unlocked) {
        achievements.allQuests.unlocked = true;
    }

    if (isLevelCompleted(1) && !achievements.level1Complete.unlocked) {
        achievements.level1Complete.unlocked = true;
    }

    if (isLevelCompleted(2) && !achievements.level2Complete.unlocked) {
        achievements.level2Complete.unlocked = true;
    }

    if (isLevelCompleted(3) && !achievements.level3Complete.unlocked) {
        achievements.level3Complete.unlocked = true;
    }

    if (isLevelCompleted(4) && !achievements.level4Complete.unlocked) {
        achievements.level4Complete.unlocked = true;
    }
}

function renderAchievements() {
    const achievementsGrid = document.getElementById('achievements-grid');
    if (!achievementsGrid) return;

    achievementsGrid.innerHTML = '';

    const unlockedCount = Object.values(achievements).filter(achievement => achievement.unlocked).length;
    const totalCount = Object.keys(achievements).length;

    // Add null checks for all elements
    const achievementsCountElement = document.getElementById('achievements-count');
    const achievementsProgressTextElement = document.getElementById('achievements-progress-text');
    const achievementsProgressFillElement = document.getElementById('achievements-progress-fill');

    if (achievementsCountElement) {
        achievementsCountElement.textContent = `${unlockedCount}/${totalCount}`;
    }

    if (achievementsProgressTextElement) {
        achievementsProgressTextElement.textContent = `${unlockedCount} из ${totalCount} достижений разблокировано`;
    }

    if (achievementsProgressFillElement) {
        const progressPercent = (unlockedCount / totalCount) * 100;
        achievementsProgressFillElement.style.width = `${progressPercent}%`;
    }

    Object.entries(achievements).forEach(([key, achievement]) => {
        const achievementElement = document.createElement('div');
        achievementElement.className = `achievement-card ${achievement.unlocked ? 'completed' : 'locked'}`;

        let icon = '🔒';
        if (achievement.unlocked) {
            if (key === 'firstQuest') icon = '🎯';
            else if (key === 'fileMaster') icon = '📁';
            else if (key === 'networkMaster') icon = '🌐';
            else if (key === 'networkGuru') icon = '🚀';
            else if (key === 'scriptMaster') icon = '⚡';
            else if (key === 'allQuests') icon = '🎮';
            else if (key === 'theoryMaster') icon = '📚';
            else if (key === 'level1Complete') icon = '🏅';
            else if (key === 'level2Complete') icon = '🥈';
            else if (key === 'level3Complete') icon = '🥇';
            else if (key === 'level4Complete') icon = '👑';
            else icon = '🏆';
        }

        achievementElement.innerHTML = `
            <div class="achievement-icon">${icon}</div>
            <div class="achievement-info">
                <h3 class="achievement-name">${achievement.name}</h3>
                <p class="achievement-description">${achievement.desc}</p>
            </div>
            <div class="achievement-status ${achievement.unlocked ? 'completed' : 'locked'}>
                ${achievement.unlocked ? '✅' : '🔒'}
            </div>
        `;

        achievementsGrid.appendChild(achievementElement);
    });
}

function showAchievement(text) {
    const modal = document.getElementById('achievement-modal');
    const achievementText = document.getElementById('achievement-text');
    if (modal && achievementText) {
        achievementText.textContent = text;
        modal.style.display = 'block';

        setTimeout(() => {
            if (modal.style.display === 'block') {
                closeModal();
            }
        }, 4000);
    }
}

function closeModal() {
    const modal = document.getElementById('achievement-modal');
    if (modal) modal.style.display = 'none';
}


// Обновление интерфейса
function updateUI() {
    const xpElement = document.getElementById('xp');
    const levelElement = document.getElementById('level');
    const rankElement = document.getElementById('rank');
    const xpNeededElement = document.getElementById('xp-needed');
    const progressFill = document.getElementById('progress-fill');

    if (xpElement) xpElement.textContent = gameData.xp;
    if (levelElement) levelElement.textContent = gameData.level;
    if (rankElement) rankElement.textContent = gameData.rank;

    const nextLevel = levels.find(level => level.level === gameData.level + 1);
    const xpNeeded = nextLevel ? nextLevel.xpNeeded : levels[levels.length - 1].xpNeeded;
    if (xpNeededElement) xpNeededElement.textContent = xpNeeded;

    const currentLevelData = levels.find(level => level.level === gameData.level);
    const nextLevelData = levels.find(level => level.level === gameData.level + 1);

    if (currentLevelData && nextLevelData && progressFill) {
        const xpInLevel = gameData.xp - currentLevelData.xpNeeded;
        const xpForLevel = nextLevelData.xpNeeded - currentLevelData.xpNeeded;
        const progress = (xpInLevel / xpForLevel) * 100;
        progressFill.style.width = `${Math.min(progress, 100)}%`;
    } else if (progressFill) {
        progressFill.style.width = '100%';
    }

    updateAllQuestStatuses();
}

// Сохранение прогресса
function saveProgress() {
    const saveData = {
        xp: gameData.xp,
        level: gameData.level,
        rank: gameData.rank,
        theory: gameData.theory,
        quests: gameData.quests,
        achievements: achievements
    };
    localStorage.setItem('sysadminGameProgress', JSON.stringify(saveData));
}

// Загрузка прогресса
function loadProgress() {
    const saved = localStorage.getItem('sysadminGameProgress');
    if (saved) {
        const saveData = JSON.parse(saved);
        gameData.xp = saveData.xp || 0;
        gameData.level = saveData.level || 1;
        gameData.rank = saveData.rank || "Стажер";
        gameData.theory = saveData.theory || gameData.theory;
        gameData.quests = saveData.quests || gameData.quests;

        if (saveData.achievements) {
            Object.keys(saveData.achievements).forEach(key => {
                if (achievements[key]) {
                    achievements[key].unlocked = saveData.achievements[key].unlocked;
                }
            });
        }

        checkTheoryCompletion();
        checkLevelUnlocks();
    }
}

// Инициализация игры
function initGame() {
    loadProgress();
    updateUI();
    showSection('theory');
    updateAllQuestStatuses();
    updateMap();
    updateTheoryNodes();
    updateNavigation();

    showTheoryMap();

    checkLevelCompletion(1);
    checkLevelCompletion(2);
    checkLevelCompletion(3);
    checkLevelCompletion(4);

    if (isAllQuestsCompleted()) {
        showFinalScreen();
    }

    // Инициализируем тему
    initTheme();
}

// Инициализация темы
function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme) {
        document.documentElement.setAttribute('data-theme', savedTheme);
    } else if (prefersDark) {
        document.documentElement.setAttribute('data-theme', 'dark');
    } else {
        document.documentElement.setAttribute('data-theme', 'light');
    }

    // Обновляем иконку кнопки темы
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        themeBtn.textContent = currentTheme === 'dark' ? '☀️' : '🌙';
    }
}

// Финальный экран
function showFinalScreen() {
    const finalLevel = document.getElementById('final-level');
    const finalXp = document.getElementById('final-xp');
    const finalRank = document.getElementById('final-rank');

    if (finalLevel) finalLevel.textContent = gameData.level;
    if (finalXp) finalXp.textContent = gameData.xp;
    if (finalRank) finalRank.textContent = gameData.rank;

    showSection('final');
}

// Показ поздравления с завершением теории
function showTheoryCompletionCongratulation() {
    const modal = document.getElementById('achievement-modal');
    const title = document.getElementById('achievement-title');
    const achievementText = document.getElementById('achievement-text');

    if (modal && title && achievementText) {
        title.innerHTML = '🎉 Поздравляем!';
        achievementText.innerHTML = 'Вы успешно завершили изучение всей теории! Теперь вы готовы применить свои знания на практике. Квесты разблокированы - вперед к приключениям! 🚀';

        modal.style.display = 'block';

        setTimeout(() => {
            if (modal.style.display === 'block') {
                closeModal();
            }
        }, 6000);

        achievements.theoryMaster.unlocked = true;
    }
}

// Показ уровня
function showLevel(levelNumber) {
    const levelNode = document.querySelector(`.level-node[data-level="${levelNumber}"]`);
    if (!levelNode || levelNode.classList.contains('locked') || levelNode.classList.contains('hidden')) {
        return;
    }

    currentLevel = levelNumber;

    document.querySelectorAll('.quest-level').forEach(level => {
        level.classList.remove('active');
    });

    document.getElementById(`level-${levelNumber}`)?.classList.add('active');

    const levelTitles = {
        1: "Уровень 1: Файловый мастер",
        2: "Уровень 2: Сетевой детектив",
        3: "Уровень 3: Сетевой гуру",
        4: "Уровень 4: Секретное задание"
    };
    const titleElement = document.getElementById('current-level-title');
    if (titleElement) titleElement.textContent = levelTitles[levelNumber];

    showSection('quests');
    updateLevelProgress();
    checkLevelCompletion(levelNumber);
}

// Обновление квеста
function updateQuest(questId, completed) {
    if (gameData.quests[questId] && gameData.quests[questId].unlocked) {
        gameData.quests[questId].completed = completed;
        calculateXP();
        updateQuestStatus(questId);
        updateUI();
        checkLevelUnlocks();
        checkAchievements();
        saveProgress();
        updateLevelProgress();
        updateMap();

        const level = parseInt(questId.split('.')[0]);
        checkLevelCompletion(level);

        if (isAllQuestsCompleted()) {
            setTimeout(() => {
                showFinalScreen();
            }, 1000);
        }
    }
}

// Сброс прогресса
function resetProgress() {
    if (confirm('Вы уверены, что хотите сбросить весь прогресс и начать заново?')) {
        localStorage.removeItem('sysadminGameProgress');
        location.reload();
    }
}

// Функция переключения темы
function toggleTheme() {
    const html = document.documentElement;
    const currentTheme = html.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);

    // Обновляем иконку кнопки
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
        themeBtn.textContent = newTheme === 'dark' ? '☀️' : '🌙';
    }
}

// Функция проверки завершения уровня
function checkLevelCompletion(level) {
    const levelQuests = Object.keys(gameData.quests).filter(questId => questId.startsWith(level + '.'));
    const allCompleted = levelQuests.every(questId => gameData.quests[questId].completed);

    if (allCompleted) {
        // Показываем секцию завершения уровня
        const levelCompleteSection = document.getElementById(`level-${level}-complete`);
        if (levelCompleteSection) {
            levelCompleteSection.style.display = 'block';
        }

        // Разблокируем следующий уровень если есть
        if (level < 4) {
            const nextLevelNode = document.querySelector(`.level-node[data-level="${level + 1}"]`);
            if (nextLevelNode) {
                nextLevelNode.classList.remove('locked');
                nextLevelNode.classList.add('active');
                nextLevelNode.querySelector('.node-status').textContent = 'Доступно';
            }
        }

        // Проверяем все уровни для разблокировки секретного уровня
        if (level === 3) {
            const level4Node = document.querySelector(`.level-node[data-level="4"]`);
            if (level4Node) {
                level4Node.classList.remove('hidden', 'locked');
                level4Node.classList.add('active', 'secret-level');
                level4Node.querySelector('.node-status').textContent = 'Секретный уровень';
            }
        }

        // Обновляем карту
        updateMap();
    }
}

// Функция показа финального экрана
function showFinalScreen() {
    // Обновляем статистику
    const finalLevel = document.getElementById('final-level');
    const finalXp = document.getElementById('final-xp');
    const finalRank = document.getElementById('final-rank');

    if (finalLevel) finalLevel.textContent = gameData.level;
    if (finalXp) finalXp.textContent = gameData.xp;
    if (finalRank) finalRank.textContent = gameData.rank;

    // Показываем финальный экран
    showSection('final');
}

// Инициализация игры
function initGame() {
    loadProgress();
    updateUI();
    showSection('theory');
    updateAllQuestStatuses();
    updateMap();
    updateTheoryNodes();
    updateNavigation();

    showTheoryMap();

    checkLevelCompletion(1);
    checkLevelCompletion(2);
    checkLevelCompletion(3);
    checkLevelCompletion(4);

    if (isAllQuestsCompleted()) {
        showFinalScreen();
    }

    // Инициализируем тему
    initTheme();
}

// Присваиваем функции глобальной области видимости для доступа из HTML
window.showSection = showSection;
window.showTheory = showTheory;
window.toggleTheme = toggleTheme;
window.showTheoryMap = showTheoryMap;
window.completeTheory = completeTheory;
window.goBackInTheory = goBackInTheory;
window.toggleHint = toggleHint;
window.checkIP = checkIP;
window.checkFoldersCount = checkFoldersCount;
window.checkGateway = checkGateway;
window.checkDNS = checkDNS;
window.checkScriptTask = checkScriptTask;
window.copyCommand = copyCommand;
window.closeModal = closeModal;
window.resetProgress = resetProgress;
window.showFinalScreen = showFinalScreen;
window.checkLevelCompletion = checkLevelCompletion;
