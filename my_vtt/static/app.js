/**
 * Клиентская логика VTT приложения.
 * Обрабатывает WebSocket подключения, отрисовку Canvas (Konva), чат и броски кубиков.
 */

// Глобальное состояние приложения
const state = {
    nick: null,              // Никнейм игрока
    playerId: null,          // Уникальный ID игрока
    roomId: 'room1',         // Идентификатор комнаты (жёстко закодирован)
    ws: null,                // WebSocket подключение
    tokenPosition: { x: 400, y: 300 },  // Текущая позиция токена
    players: [],             // Список игроков в комнате
    isDragging: false        // Флаг перетаскивания токена
};

// Константы для игрового поля
const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;
const GRID_SIZE = 50;

// Konva объекты
let stage = null;
let backgroundLayer = null;
let gridLayer = null;
let tokenLayer = null;
let token = null;

/**
 * Инициализация при загрузке страницы
 */
document.addEventListener('DOMContentLoaded', () => {
    setupLoginModal();
});

/**
 * Настройка модального окна входа
 */
function setupLoginModal() {
    const nicknameInput = document.getElementById('nickname-input');
    const joinBtn = document.getElementById('join-btn');
    
    // Обработка нажатия Enter в поле ввода ника
    nicknameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleJoin();
        }
    });
    
    // Обработка клика по кнопке "Войти"
    joinBtn.addEventListener('click', handleJoin);
}

/**
 * Обработка входа в комнату
 */
function handleJoin() {
    const nicknameInput = document.getElementById('nickname-input');
    const nick = nicknameInput.value.trim();
    
    if (!nick) {
        alert('Пожалуйста, введите никнейм!');
        return;
    }
    
    // Сохраняем ник и генерируем уникальный ID
    state.nick = nick;
    state.playerId = generateUniqueId();
    
    // Скрываем модальное окно, показываем интерфейс
    document.getElementById('login-modal').classList.add('hidden');
    document.getElementById('main-interface').classList.remove('hidden');
    
    // Инициализируем Konva и подключаемся к WebSocket
    initKonva();
    connectWebSocket();
}

/**
 * Генерация уникального ID для игрока
 */
function generateUniqueId() {
    return 'player_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

/**
 * Инициализация Konva Canvas
 */
function initKonva() {
    // Создаём stage (основной контейнер Konva)
    stage = new Konva.Stage({
        container: 'canvas-container',
        width: CANVAS_WIDTH,
        height: CANVAS_HEIGHT
    });
    
    // Слой для фона
    backgroundLayer = new Konva.Layer();
    stage.add(backgroundLayer);
    
    // Слой для сетки
    gridLayer = new Konva.Layer();
    stage.add(gridLayer);
    
    // Слой для токенов
    tokenLayer = new Konva.Layer();
    stage.add(tokenLayer);
    
    // Рисуем фон
    drawBackground();
    
    // Рисуем сетку
    drawGrid();
    
    // Создаём токен
    createToken(state.tokenPosition.x, state.tokenPosition.y);
}

/**
 * Отрисовка фонового изображения
 */
function drawBackground() {
    const backgroundImage = new Image();
    backgroundImage.crossOrigin = 'Anonymous';
    backgroundImage.src = 'https://via.placeholder.com/800x600.png?text=Map';
    
    backgroundImage.onload = () => {
        const bg = new Konva.Image({
            image: backgroundImage,
            width: CANVAS_WIDTH,
            height: CANVAS_HEIGHT
        });
        backgroundLayer.add(bg);
        backgroundLayer.batchDraw();
    };
}

/**
 * Отрисовка сетки на игровом поле
 */
function drawGrid() {
    // Вертикальные линии
    for (let x = 0; x <= CANVAS_WIDTH; x += GRID_SIZE) {
        const line = new Konva.Line({
            points: [x, 0, x, CANVAS_HEIGHT],
            stroke: 'rgba(255, 255, 255, 0.2)',
            strokeWidth: 1
        });
        gridLayer.add(line);
    }
    
    // Горизонтальные линии
    for (let y = 0; y <= CANVAS_HEIGHT; y += GRID_SIZE) {
        const line = new Konva.Line({
            points: [0, y, CANVAS_WIDTH, y],
            stroke: 'rgba(255, 255, 255, 0.2)',
            strokeWidth: 1
        });
        gridLayer.add(line);
    }
    
    gridLayer.batchDraw();
}

/**
 * Создание токена (синий кружок)
 */
function createToken(x, y) {
    token = new Konva.Circle({
        x: x,
        y: y,
        radius: 25,
        fill: '#3498db',
        stroke: '#2980b9',
        strokeWidth: 3,
        draggable: true,
        shadowColor: 'black',
        shadowBlur: 10,
        shadowOpacity: 0.5
    });
    
    // Обработка начала перетаскивания
    token.on('dragstart', () => {
        state.isDragging = true;
    });
    
    // Обработка конца перетаскивания - отправляем координаты на сервер
    token.on('dragend', () => {
        state.isDragging = false;
        const pos = token.position();
        sendMove(pos.x, pos.y);
    });
    
    tokenLayer.add(token);
    tokenLayer.batchDraw();
}

/**
 * Подключение к WebSocket серверу
 */
function connectWebSocket() {
    const wsUrl = `ws://${window.location.host}/ws/${state.roomId}`;
    state.ws = new WebSocket(wsUrl);
    
    // При открытии соединения
    state.ws.onopen = () => {
        console.log('WebSocket подключён');
        // Отправляем сообщение о присоединении
        sendMessage({
            type: 'join',
            nick: state.nick,
            id: state.playerId
        });
    };
    
    // При получении сообщения
    state.ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        handleMessage(data);
    };
    
    // При ошибке
    state.ws.onerror = (error) => {
        console.error('WebSocket ошибка:', error);
    };
    
    // При закрытии соединения
    state.ws.onclose = () => {
        console.log('WebSocket отключён');
        addSystemMessage('Соединение с сервером потеряно. Перезагрузите страницу.');
    };
}

/**
 * Отправка сообщения через WebSocket
 */
function sendMessage(data) {
    if (state.ws && state.ws.readyState === WebSocket.OPEN) {
        state.ws.send(JSON.stringify(data));
    }
}

/**
 * Отправка команды перемещения токена
 */
function sendMove(x, y) {
    sendMessage({
        type: 'move',
        x: Math.round(x),
        y: Math.round(y)
    });
}

/**
 * Обработка входящих сообщений от сервера
 */
function handleMessage(data) {
    switch (data.type) {
        case 'init':
            // Инициализационные данные при подключении
            handleInit(data);
            break;
        
        case 'move':
            // Перемещение токена
            handleMove(data);
            break;
        
        case 'chat':
            // Сообщение в чат
            handleChat(data);
            break;
        
        case 'join':
            // Новый игрок присоединился
            handleJoinPlayer(data);
            break;
        
        case 'leave':
            // Игрок покинул комнату
            handleLeavePlayer(data);
            break;
    }
}

/**
 * Обработка инициализационных данных
 */
function handleInit(data) {
    // Обновляем позицию токена
    if (data.token) {
        state.tokenPosition = data.token;
        if (token) {
            token.position(data.token);
            tokenLayer.batchDraw();
        }
    }
    
    // Обновляем список игроков
    if (data.players) {
        state.players = data.players;
        updatePlayersList();
    }
    
    // Восстанавливаем историю чата
    if (data.chat_history) {
        data.chat_history.forEach(msg => {
            addMessageToDOM(msg.nick, msg.text, msg.nick === 'Система');
        });
    }
}

/**
 * Обработка перемещения токена
 */
function handleMove(data) {
    // Игнорируем собственные движения (если токен уже в этой позиции или мы его тащим)
    if (state.isDragging) {
        return;
    }
    
    const currentPos = token ? token.position() : { x: 0, y: 0 };
    if (Math.abs(currentPos.x - data.x) < 1 && Math.abs(currentPos.y - data.y) < 1) {
        return;
    }
    
    // Обновляем позицию токена
    if (token) {
        token.position({ x: data.x, y: data.y });
        tokenLayer.batchDraw();
    }
    state.tokenPosition = { x: data.x, y: data.y };
}

/**
 * Обработка сообщения в чате
 */
function handleChat(data) {
    addMessageToDOM(data.nick, data.text, data.nick === 'Система');
}

/**
 * Обработка присоединения нового игрока
 */
function handleJoinPlayer(data) {
    if (!state.players.includes(data.nick)) {
        state.players.push(data.nick);
        updatePlayersList();
        addSystemMessage(`${data.nick} присоединился к игре.`);
    }
}

/**
 * Обработка ухода игрока
 */
function handleLeavePlayer(data) {
    const index = state.players.indexOf(data.nick);
    if (index > -1) {
        state.players.splice(index, 1);
        updatePlayersList();
        addSystemMessage(`${data.nick} покинул игру.`);
    }
}

/**
 * Обновление списка игроков в DOM
 */
function updatePlayersList() {
    const playersList = document.getElementById('players-list');
    playersList.innerHTML = '';
    
    state.players.forEach(nick => {
        const li = document.createElement('li');
        li.textContent = nick;
        playersList.appendChild(li);
    });
}

/**
 * Добавление сообщения в чат
 */
function addMessageToDOM(nick, text, isSystem = false) {
    const chatHistory = document.getElementById('chat-history');
    
    const messageDiv = document.createElement('div');
    messageDiv.className = 'chat-message' + (isSystem ? ' system' : '');
    
    const nickSpan = document.createElement('span');
    nickSpan.className = 'nick';
    nickSpan.textContent = nick + ':';
    
    const textSpan = document.createElement('span');
    textSpan.className = 'text';
    textSpan.textContent = ' ' + text;
    
    messageDiv.appendChild(nickSpan);
    messageDiv.appendChild(textSpan);
    
    chatHistory.appendChild(messageDiv);
    
    // Прокрутка вниз
    chatHistory.scrollTop = chatHistory.scrollHeight;
}

/**
 * Добавление системного сообщения
 */
function addSystemMessage(text) {
    addMessageToDOM('Система', text, true);
}

/**
 * Обработка броска кубиков
 */
function rollDice(expression) {
    try {
        // Используем библиотеку dice-roller
        const roll = new DiceRoll(expression);
        return {
            success: true,
            result: roll.total,
            output: roll.output
        };
    } catch (error) {
        return {
            success: false,
            error: 'Неверный формат броска'
        };
    }
}

/**
 * Отправка сообщения в чат
 */
function sendChatMessage() {
    const chatInput = document.getElementById('chat-input');
    const text = chatInput.value.trim();
    
    if (!text) {
        return;
    }
    
    // Проверяем, начинается ли сообщение с /r (бросок кубиков)
    if (text.startsWith('/r')) {
        const expression = text.substring(2).trim();
        
        if (expression) {
            const rollResult = rollDice(expression);
            
            if (rollResult.success) {
                const messageText = `${state.nick} бросает ${expression} = ${rollResult.result}`;
                
                // Отправляем как обычное сообщение от имени Системы
                sendMessage({
                    type: 'chat',
                    nick: 'Система',
                    text: messageText
                });
            } else {
                addSystemMessage('Ошибка: неверный формат броска кубиков. Пример: /r 2d6+3');
            }
        }
    } else {
        // Обычное сообщение
        sendMessage({
            type: 'chat',
            nick: state.nick,
            text: text
        });
    }
    
    // Очищаем поле ввода
    chatInput.value = '';
}

// Настройка обработчиков для чата
document.addEventListener('DOMContentLoaded', () => {
    const chatInput = document.getElementById('chat-input');
    const sendBtn = document.getElementById('send-btn');
    
    // Отправка по нажатию Enter
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendChatMessage();
        }
    });
    
    // Отправка по клику на кнопку
    sendBtn.addEventListener('click', sendChatMessage);
});
