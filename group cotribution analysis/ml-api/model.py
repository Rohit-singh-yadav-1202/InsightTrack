from sklearn.linear_model import LinearRegression
import pandas as pd
import numpy as np

def train_and_predict(df):
    
    if df.empty or 'tasks_completed' not in df.columns:
        return []

    X = df[['tasks_completed', 'time_spent']]
    y = (df['tasks_completed'] * 10) + (df['time_spent'] * 2)

    model = LinearRegression()
    model.fit(X, y)

    df['score'] = model.predict(X)
    return df.sort_values(by='score', ascending=False).to_dict(orient='records')