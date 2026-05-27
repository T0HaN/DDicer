"""
VTT (Virtual Tabletop) сервер на FastAPI с WebSocket поддержкой.
Хранит состояние комнат в памяти (словари Python).
"""

import asyncio
import json
from typing import Dict, List, Set
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse
from pydantic import BaseModel
import uvicorn

# Создаём приложение FastAPI
app = FastAPI(title="VTT Server")

# Подключаем статические файлы из папки static/
app.mount("/static", StaticFiles(directory="static"), name="static")


class RoomState:
    """
    Класс для хранения состояния комнаты.
    В будущем можно легко заменить словари на SQLAlchemy модели.
    """
    def __init__(self):
        self.token_position = {"x": 400, "y": 300}  # Начальная позиция токена
        self.players: List[Dict] = []  # Список игроков: [{"nick": "...", "id": "..."}]
        self.chat_history: List[Dict] = []  # История чата (до 100 сообщений)
        self.connections: Set[WebSocket] = set()  # Активные WebSocket подключения


# Хранилище комнат: ключ - название комнаты, значение - объект RoomState
rooms: Dict[str, RoomState] = {}


def get_or_create_room(room_id: str) -> RoomState:
    """Получить комнату или создать новую, если не существует."""
    if room_id not in rooms:
        rooms[room_id] = RoomState()
    return rooms[room_id]


async def broadcast_to_room(room: RoomState, message: dict, exclude: WebSocket = None):
    """
    Отправить сообщение всем подключенным игрокам в комнате.
    exclude - подключение, которое нужно исключить из рассылки (опционально).
    """
    disconnected = set()
    for connection in room.connections:
        if connection != exclude:
            try:
                await connection.send_json(message)
            except Exception:
                # Если отправка не удалась, помечаем подключение как отключённое
                disconnected.add(connection)
    
    # Удаляем отключённые подключения
    room.connections -= disconnected


@app.get("/")
async def root():
    """Перенаправление на главную страницу."""
    return HTMLResponse(content='<meta http-equiv="refresh" content="0; url=/static/index.html">')


@app.websocket("/ws/{room_id}")
async def websocket_endpoint(websocket: WebSocket, room_id: str):
    """
    Обработчик WebSocket подключений.
    room_id - идентификатор комнаты (например, "room1").
    """
    # Принимаем подключение
    await websocket.accept()
    
    # Получаем или создаём комнату
    room = get_or_create_room(room_id)
    
    # Добавляем подключение в список активных
    room.connections.add(websocket)
    
    player_nick = None
    player_id = None
    
    try:
        # Ждем первое сообщение с ником игрока
        data = await websocket.receive_json()
        
        if data.get("type") == "join":
            player_nick = data.get("nick", "Аноним")
            player_id = data.get("id", str(id(websocket)))
            
            # Добавляем игрока в список
            room.players.append({"nick": player_nick, "id": player_id})
            
            # Отправляем инициализационные данные новому игроку
            init_message = {
                "type": "init",
                "token": room.token_position.copy(),
                "players": [p["nick"] for p in room.players],
                "chat_history": room.chat_history[-50:]  # Последние 50 сообщений
            }
            await websocket.send_json(init_message)
            
            # Оповещаем всех о новом игроке
            join_message = {"type": "join", "nick": player_nick}
            await broadcast_to_room(room, join_message, exclude=websocket)
        
        # Основной цикл обработки сообщений
        async for message in websocket:
            try:
                data = json.loads(message)
                msg_type = data.get("type")
                
                if msg_type == "move":
                    # Обновление позиции токена
                    new_x = data.get("x", room.token_position["x"])
                    new_y = data.get("y", room.token_position["y"])
                    
                    room.token_position = {"x": new_x, "y": new_y}
                    
                    # Рассылаем всем (включая отправителя, клиент сам отфильтрует)
                    move_message = {
                        "type": "move",
                        "x": new_x,
                        "y": new_y,
                        "player_id": player_id
                    }
                    await broadcast_to_room(room, move_message)
                
                elif msg_type == "chat":
                    # Сообщение в чат
                    nick = data.get("nick", player_nick)
                    text = data.get("text", "")
                    
                    chat_message = {
                        "type": "chat",
                        "nick": nick,
                        "text": text
                    }
                    
                    # Сохраняем в историю (максимум 100 сообщений)
                    room.chat_history.append(chat_message)
                    if len(room.chat_history) > 100:
                        room.chat_history.pop(0)
                    
                    # Рассылаем всем
                    await broadcast_to_room(room, chat_message)
                
            except json.JSONDecodeError:
                # Игнорируем некорректные JSON сообщения
                pass
    
    except WebSocketDisconnect:
        # Клиент отключился
        pass
    
    finally:
        # Удаляем подключение из списка
        room.connections.discard(websocket)
        
        # Удаляем игрока из списка
        if player_id:
            room.players = [p for p in room.players if p["id"] != player_id]
        
        # Оповещаем всех об уходе игрока
        if player_nick:
            leave_message = {"type": "leave", "nick": player_nick}
            await broadcast_to_room(room, leave_message)


if __name__ == "__main__":
    # Запуск сервера через uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
