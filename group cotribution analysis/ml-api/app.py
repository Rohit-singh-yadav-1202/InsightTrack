from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
from model import train_and_predict

app = Flask(__name__)
CORS(app) 

@app.route('/analyze', methods=['POST'])
def analyze():
    data = request.json
    if not data:
        return jsonify([])
    
    df = pd.DataFrame(data)
    
    if 'tasks_completed' not in df.columns: df['tasks_completed'] = 0
    if 'time_spent' not in df.columns: df['time_spent'] = 0
    
    try:
        result = train_and_predict(df)
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(port=5001, debug=True)