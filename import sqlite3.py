import sqlite3
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# 1. Setup an in-memory database for the simulation
def init_db():
    conn = sqlite3.connect(':memory:') # RAM only, resets on restart
    c = conn.cursor()
    c.execute('''CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, password TEXT)''')
    c.execute("INSERT INTO users (username, password) VALUES ('admin', 'super_secret_pass')")
    c.execute("INSERT INTO users (username, password) VALUES ('student', 'learning123')")
    conn.commit()
    return conn

# 2. The Simulation Route
@app.route('/simulate/login', methods=['POST'])
def simulation_login():
    data = request.json
    username_input = data.get('username')
    password_input = data.get('password')
    mode = data.get('mode') # 'vulnerable' or 'secure'

    conn = init_db()
    cursor = conn.cursor()
    
    result = {}

    try:
        if mode == 'vulnerable':
            # --- VULNERABLE CODE ---
            # This simulates legacy code where inputs are concatenated directly.
            # Attack vector: username = "admin' --"
            query = f"SELECT * FROM users WHERE username = '{username_input}' AND password = '{password_input}'"
            
            cursor.executescript(query) if ';' in query else cursor.execute(query)
            user = cursor.fetchone()
            
            result = {
                "status": "success" if user else "failure",
                "executed_query": query, # Show the user exactly what happened
                "explanation": "In vulnerable mode, your input was pasted directly into the SQL command. If you used special characters like ' or --, you altered the query logic."
            }

        elif mode == 'secure':
            # --- SECURE CODE ---
            # This uses Parameterized Queries. The database treats input as data, not executable code.
            query = "SELECT * FROM users WHERE username = ? AND password = ?"
            
            cursor.execute(query, (username_input, password_input))
            user = cursor.fetchone()

            result = {
                "status": "success" if user else "failure",
                "executed_query": "SELECT * FROM users WHERE username = ? AND password = ?",
                "explanation": "In secure mode, we used Parameterized Queries. Even if you input SQL commands, the database treated them strictly as text strings."
            }
            
    except Exception as e:
        result = {
            "status": "error",
            "message": str(e)
        }
    finally:
        conn.close()

    return jsonify(result)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
