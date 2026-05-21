import sqlite3
import datetime

class MemoryStore:
    def __init__(self, db_path="memory.db"):
        self.conn = sqlite3.connect(db_path, check_same_thread=False)
        self.cursor = self.conn.cursor()
        self.cursor.execute('''
            CREATE TABLE IF NOT EXISTS interactions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id TEXT,
                role TEXT,
                message TEXT,
                reply TEXT,
                intent TEXT,
                timestamp TEXT
            )
        ''')
        self.conn.commit()

    def save_interaction(self, user_id, role, message, reply, intent):
        now = datetime.datetime.utcnow().isoformat()
        self.cursor.execute('''
            INSERT INTO interactions (user_id, role, message, reply, intent, timestamp)
            VALUES (?, ?, ?, ?, ?, ?)
        ''', (user_id, role, message, reply, intent, now))
        self.conn.commit()
