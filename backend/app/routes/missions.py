# app/routes/missions.py - Mission management endpoints
from flask import Blueprint, request, jsonify
from datetime import datetime, timedelta
import uuid

bp = Blueprint('missions', __name__, url_prefix='/api/missions')

# In-memory storage for MVP (replace with database later)
missions_db = []
user_missions_db = {}  # user_id -> [mission_ids]

def generate_mission_based_on_spending(spending_data):
    """Generate a mission based on highest spending category"""
    if not spending_data:
        return None
    
    # Find highest spending category
    highest_category = max(spending_data.items(), key=lambda x: x[1])
    category_name = highest_category[0]
    current_spending = highest_category[1]
    
    # Calculate target (reduce by 30%)
    target_amount = current_spending * 0.7
    
    mission_templates = {
        'food': {
            'title': f'Reduce Food Spending',
            'description': f'Keep your food expenses under ₹{target_amount:.0f} today',
            'category': 'food',
            'points_reward': 50,
        },
        'transport': {
            'title': f'Transport Budget Challenge',
            'description': f'Limit transport costs to ₹{target_amount:.0f} today',
            'category': 'transport',
            'points_reward': 50,
        },
        'shopping': {
            'title': f'Shopping Discipline',
            'description': f'Spend less than ₹{target_amount:.0f} on shopping today',
            'category': 'shopping',
            'points_reward': 50,
        },
        'entertainment': {
            'title': f'Entertainment Control',
            'description': f'Keep entertainment under ₹{target_amount:.0f} today',
            'category': 'entertainment',
            'points_reward': 50,
        },
    }
    
    template = mission_templates.get(category_name, {
        'title': 'Spending Control',
        'description': f'Keep {category_name} expenses under ₹{target_amount:.0f}',
        'category': category_name,
        'points_reward': 50,
    })
    
    mission = {
        'id': str(uuid.uuid4()),
        'title': template['title'],
        'description': template['description'],
        'category': template['category'],
        'target_amount': target_amount,
        'current_amount': 0,
        'status': 'pending',
        'points_reward': template['points_reward'],
        'deadline': (datetime.now() + timedelta(days=1)).isoformat(),
        'created_at': datetime.now().isoformat(),
    }
    
    return mission


@bp.route('/generate', methods=['POST'])
def generate_mission():
    """Generate a new mission for the user"""
    data = request.get_json()
    user_id = data.get('user_id', 'default_user')
    spending_data = data.get('spending_data', {})
    
    # Generate mission based on spending patterns
    mission = generate_mission_based_on_spending(spending_data)
    
    if not mission:
        # Default mission if no spending data
        mission = {
            'id': str(uuid.uuid4()),
            'title': 'Zero Spend Challenge',
            'description': 'Try to have a day with no unnecessary expenses',
            'category': 'general',
            'target_amount': 0,
            'current_amount': 0,
            'status': 'pending',
            'points_reward': 100,
            'deadline': (datetime.now() + timedelta(days=1)).isoformat(),
            'created_at': datetime.now().isoformat(),
        }
    
    # Store mission
    missions_db.append(mission)
    
    if user_id not in user_missions_db:
        user_missions_db[user_id] = []
    user_missions_db[user_id].append(mission['id'])
    
    return jsonify({
        'success': True,
        'mission': mission
    }), 200


@bp.route('/all', methods=['GET'])
def get_all_missions():
    """Get all missions for a user"""
    user_id = request.args.get('user_id', 'default_user')
    
    user_mission_ids = user_missions_db.get(user_id, [])
    user_missions = [m for m in missions_db if m['id'] in user_mission_ids]
    
    return jsonify({
        'success': True,
        'missions': user_missions,
        'count': len(user_missions)
    }), 200


@bp.route('/<mission_id>', methods=['GET'])
def get_mission(mission_id):
    """Get a specific mission"""
    mission = next((m for m in missions_db if m['id'] == mission_id), None)
    
    if not mission:
        return jsonify({'error': 'Mission not found'}), 404
    
    return jsonify({
        'success': True,
        'mission': mission
    }), 200


@bp.route('/<mission_id>/update', methods=['POST'])
def update_mission_progress(mission_id):
    """Update mission progress"""
    data = request.get_json()
    amount = data.get('amount', 0)
    
    mission = next((m for m in missions_db if m['id'] == mission_id), None)
    
    if not mission:
        return jsonify({'error': 'Mission not found'}), 404
    
    # Update current amount
    mission['current_amount'] += amount
    mission['status'] = 'in_progress'
    
    # Check if mission is completed
    if mission['current_amount'] >= mission['target_amount']:
        mission['status'] = 'completed'
    
    # Check if mission is failed (past deadline and not completed)
    deadline = datetime.fromisoformat(mission['deadline'])
    if datetime.now() > deadline and mission['status'] != 'completed':
        mission['status'] = 'failed'
    
    return jsonify({
        'success': True,
        'mission': mission
    }), 200


@bp.route('/<mission_id>/complete', methods=['POST'])
def complete_mission(mission_id):
    """Mark a mission as completed"""
    mission = next((m for m in missions_db if m['id'] == mission_id), None)
    
    if not mission:
        return jsonify({'error': 'Mission not found'}), 404
    
    if mission['current_amount'] < mission['target_amount']:
        return jsonify({
            'error': 'Mission not yet completed',
            'current': mission['current_amount'],
            'target': mission['target_amount']
        }), 400
    
    mission['status'] = 'completed'
    mission['completed_at'] = datetime.now().isoformat()
    
    return jsonify({
        'success': True,
        'mission': mission,
        'points_earned': mission['points_reward']
    }), 200


@bp.route('/validate', methods=['POST'])
def validate_mission_from_transaction():
    """Validate if a transaction affects any active missions"""
    data = request.get_json()
    user_id = data.get('user_id', 'default_user')
    transaction = data.get('transaction', {})
    
    category = transaction.get('category', '')
    amount = transaction.get('amount', 0)
    transaction_type = transaction.get('type', 'debit')
    
    # Get user's active missions
    user_mission_ids = user_missions_db.get(user_id, [])
    active_missions = [
        m for m in missions_db 
        if m['id'] in user_mission_ids 
        and m['status'] in ['pending', 'in_progress']
        and m['category'] == category
    ]
    
    updated_missions = []
    
    # Update relevant missions
    for mission in active_missions:
        if transaction_type == 'debit':
            mission['current_amount'] += amount
            mission['status'] = 'in_progress'
            
            # Check if exceeded target
            if mission['current_amount'] > mission['target_amount']:
                mission['status'] = 'failed'
            
            updated_missions.append(mission)
    
    return jsonify({
        'success': True,
        'updated_missions': updated_missions,
        'missions_affected': len(updated_missions)
    }), 200


@bp.route('/stats', methods=['GET'])
def get_mission_stats():
    """Get mission statistics for a user"""
    user_id = request.args.get('user_id', 'default_user')
    
    user_mission_ids = user_missions_db.get(user_id, [])
    user_missions = [m for m in missions_db if m['id'] in user_mission_ids]
    
    completed = len([m for m in user_missions if m['status'] == 'completed'])
    failed = len([m for m in user_missions if m['status'] == 'failed'])
    active = len([m for m in user_missions if m['status'] in ['pending', 'in_progress']])
    total_points = sum(m['points_reward'] for m in user_missions if m['status'] == 'completed')
    
    success_rate = (completed / len(user_missions) * 100) if user_missions else 0
    
    return jsonify({
        'success': True,
        'stats': {
            'total_missions': len(user_missions),
            'completed': completed,
            'failed': failed,
            'active': active,
            'total_points_earned': total_points,
            'success_rate': round(success_rate, 1)
        }
    }), 200