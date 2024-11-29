from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from pymongo import MongoClient
from datetime import datetime, timedelta
from flask_jwt_extended import jwt_required, JWTManager, create_access_token
import os 
from openai import AzureOpenAI
from dotenv import load_dotenv

load_dotenv()


azure_api_key=os.getenv("AZURE_OPENAI_API_KEY")
azure_bash_url=os.getenv("AZURE_OPENAI_ENDPOINT")
azure_api_version=os.getenv("OPENAI_API_VERSION")

mongo_url=os.getenv("MONGO_CONNECTION_URL")


app = Flask(__name__)

azure_client = AzureOpenAI(api_key=azure_api_key,api_version=azure_api_version,
    azure_endpoint=azure_bash_url)

CORS(app, resources={r"/*": {"origins": "http://localhost:3000"}})
app.config['SECRET_KEY'] = 'nvjwvvowjmncjncjwenifowefe'  # Change this to a secure secret key
app.config['JWT_SECRET_KEY'] = 'jcnsjcvjsdvsjvbsdjlvbsjvbslj'
app.config['JWT_TOKEN_LOCATION'] = ['headers']
jwt = JWTManager(app)

# MongoDB connection
mongo_client = MongoClient(mongo_url)
db = mongo_client['LoginPage']
users_collection = db['user_details']


def response(user_question):
    response = azure_client.chat.completions.create(
            model="GPT-4o", # replace with the model deployment name of your o1-preview, or o1-mini model
            messages=[
                {"role": "system", "content": "you are helfull ai assitant  to answer the user question"},
                {"role": "user", "content": f"{user_question}"}
            ])
    return response.choices[0].message.content

@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    
    # Check if user already exists
    if users_collection.find_one({'email': data['email']}):
        return jsonify({'error': 'Email already registered'}), 400
    
    # Create new user
    new_user = {
        'email': data['email'],
        'password': generate_password_hash(data['password']),
        'created_at': datetime.utcnow()
    }
    
    users_collection.insert_one(new_user)
    return jsonify({'message': 'User registered successfully'}), 201

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    user = users_collection.find_one({'email': data['email']})
    
    if not user or not check_password_hash(user['password'], data['password']):
        return jsonify({'error': 'Invalid credentials'}), 401
    
    # Generate JWT token using Flask-JWT-Extended's create_access_token
    access_token = create_access_token(identity=str(user['_id']))  # Identity can be the user's ID
    
    return jsonify({
        'token': access_token,
        'email': user['email']
    })

# Dropdown Options Endpoint
@app.route('/api/dropdown-options', methods=['GET'])
def get_dropdown_options():
    # Example dropdown options - replace with your actual data retrieval logic
    return jsonify({
        'dropdown1': ['Option A1', 'Option A2', 'Option A3'],
        'dropdown2': ['Option B1', 'Option B2', 'Option B3']
    })

# Chat Endpoint
@app.route('/api/chat', methods=['POST'])
def process_chat():
    data = request.json
    user_input = data.get('input', '')
    dropdown1 = data.get('dropdown1', '')
    dropdown2 = data.get('dropdown2', '')

    # Your chat processing logic here
    # This is a placeholder response
    bot_response = response(user_input)

    return jsonify({
        'response': bot_response
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)
