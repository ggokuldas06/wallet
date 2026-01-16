# app/__init__.py - Enhanced Flask app factory with all routes
from flask import Flask
from flask_cors import CORS

def create_app():
    app = Flask(__name__)
    
    # Enable CORS for mobile app communication
    CORS(app)
    
    # Load configuration
    app.config.from_object('config.Config')
    
    # Register blueprints
    from app.routes import transactions, risk_analysis, missions, streak
    
    app.register_blueprint(transactions.bp)
    app.register_blueprint(risk_analysis.bp)
    app.register_blueprint(missions.bp)
    app.register_blueprint(streak.bp)
    
    # Health check endpoint
    @app.route('/health', methods=['GET'])
    def health_check():
        return {
            'status': 'healthy', 
            'message': 'LifeSaver Wallet API is running',
            'version': '2.0.0',
            'features': [
                'transactions',
                'risk_analysis',
                'missions',
                'streak',
                'gamification'
            ]
        }, 200
    
    # API info endpoint
    @app.route('/api/info', methods=['GET'])
    def api_info():
        return {
            'app_name': 'LifeSaver Wallet API',
            'version': '2.0.0',
            'endpoints': {
                'transactions': '/api/transactions/*',
                'risk_analysis': '/api/risk/*',
                'missions': '/api/missions/*',
                'streak': '/api/streak/*',
            }
        }, 200
    
    return app