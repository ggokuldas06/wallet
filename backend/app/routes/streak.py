# app/routes/streak.py - Streak management endpoints
from flask import Blueprint, request, jsonify
from datetime import datetime, timedelta

bp = Blueprint('streak', __name__, url_prefix='/api/streak')

# In-memory storage for MVP
streak_db = {}  # user_id -> streak_data

def get_user_streak(user_id):
    """Get or create user streak data"""
    if user_id not in streak_db:
        streak_db[user_id] = {
            'user_id': user_id,
            'current_streak': 0,
            'longest_streak': 0,
            'last_activity_date': None,
            'freeze_count': 0,
            'perfect_days': 0,
            'freeze_active': False,
            'created_at': datetime.now().isoformat(),
        }
    return streak_db[user_id]


def check_streak_validity(streak_data):
    """Check if streak is still valid based on last activity"""
    if not streak_data['last_activity_date']:
        return True
    
    last_activity = datetime.fromisoformat(streak_data['last_activity_date'])
    now = datetime.now()
    days_since_activity = (now - last_activity).days
    
    if days_since_activity == 0:
        # Same day activity
        return True
    elif days_since_activity == 1:
        # Next day activity - streak continues
        return True
    elif days_since_activity > 1:
        # Missed a day
        if streak_data['freeze_active']:
            # Freeze protects the streak
            streak_data['freeze_active'] = False
            return True
        else:
            # Streak is broken
            return False
    
    return True


@bp.route('/check', methods=['POST'])
def check_streak():
    """Check and update user streak"""
    data = request.get_json()
    user_id = data.get('user_id', 'default_user')
    
    streak_data = get_user_streak(user_id)
    is_valid = check_streak_validity(streak_data)
    
    if not is_valid:
        # Streak broken
        streak_data['current_streak'] = 0
        streak_data['freeze_active'] = False
    
    return jsonify({
        'success': True,
        'streak': streak_data,
        'is_valid': is_valid
    }), 200


@bp.route('/increment', methods=['POST'])
def increment_streak():
    """Increment user streak for completing daily activity"""
    data = request.get_json()
    user_id = data.get('user_id', 'default_user')
    activity_type = data.get('activity_type', 'mission')  # mission, zero_spend, etc.
    
    streak_data = get_user_streak(user_id)
    now = datetime.now()
    
    # Check if already incremented today
    if streak_data['last_activity_date']:
        last_activity = datetime.fromisoformat(streak_data['last_activity_date'])
        if last_activity.date() == now.date():
            return jsonify({
                'success': False,
                'message': 'Streak already incremented today',
                'streak': streak_data
            }), 400
    
    # Check if streak is still valid
    is_valid = check_streak_validity(streak_data)
    
    if not is_valid:
        # Start new streak
        streak_data['current_streak'] = 1
    else:
        # Increment existing streak
        streak_data['current_streak'] += 1
    
    # Update longest streak if needed
    if streak_data['current_streak'] > streak_data['longest_streak']:
        streak_data['longest_streak'] = streak_data['current_streak']
    
    # Update last activity date
    streak_data['last_activity_date'] = now.isoformat()
    
    # Track perfect days (zero spend)
    if activity_type == 'zero_spend':
        streak_data['perfect_days'] += 1
    
    return jsonify({
        'success': True,
        'streak': streak_data,
        'message': f'Streak is now {streak_data["current_streak"]} days!'
    }), 200


@bp.route('/use-freeze', methods=['POST'])
def use_freeze():
    """Use a streak freeze"""
    data = request.get_json()
    user_id = data.get('user_id', 'default_user')
    
    streak_data = get_user_streak(user_id)
    
    if streak_data['freeze_count'] <= 0:
        return jsonify({
            'success': False,
            'error': 'No freezes available'
        }), 400
    
    # Activate freeze
    streak_data['freeze_count'] -= 1
    streak_data['freeze_active'] = True
    
    return jsonify({
        'success': True,
        'streak': streak_data,
        'message': 'Freeze activated! Your streak is protected.'
    }), 200


@bp.route('/add-freeze', methods=['POST'])
def add_freeze():
    """Award a freeze to the user (earned from missions)"""
    data = request.get_json()
    user_id = data.get('user_id', 'default_user')
    count = data.get('count', 1)
    
    streak_data = get_user_streak(user_id)
    streak_data['freeze_count'] += count
    
    return jsonify({
        'success': True,
        'streak': streak_data,
        'message': f'Earned {count} streak freeze(s)!'
    }), 200


@bp.route('/perfect-day', methods=['POST'])
def record_perfect_day():
    """Record a zero-spend perfect day"""
    data = request.get_json()
    user_id = data.get('user_id', 'default_user')
    
    streak_data = get_user_streak(user_id)
    streak_data['perfect_days'] += 1
    
    # Increment streak as well
    increment_result = increment_streak_internal(user_id, 'zero_spend')
    
    return jsonify({
        'success': True,
        'streak': streak_data,
        'points_earned': 100,  # Perfect days earn bonus points
        'message': 'Perfect day recorded! +100 points'
    }), 200


def increment_streak_internal(user_id, activity_type='mission'):
    """Internal function to increment streak"""
    streak_data = get_user_streak(user_id)
    now = datetime.now()
    
    # Check if already incremented today
    if streak_data['last_activity_date']:
        last_activity = datetime.fromisoformat(streak_data['last_activity_date'])
        if last_activity.date() == now.date():
            return streak_data
    
    # Check if streak is still valid
    is_valid = check_streak_validity(streak_data)
    
    if not is_valid:
        streak_data['current_streak'] = 1
    else:
        streak_data['current_streak'] += 1
    
    if streak_data['current_streak'] > streak_data['longest_streak']:
        streak_data['longest_streak'] = streak_data['current_streak']
    
    streak_data['last_activity_date'] = now.isoformat()
    
    return streak_data


@bp.route('/get', methods=['GET'])
def get_streak():
    """Get user's streak data"""
    user_id = request.args.get('user_id', 'default_user')
    
    streak_data = get_user_streak(user_id)
    
    # Check validity
    is_valid = check_streak_validity(streak_data)
    
    if not is_valid and streak_data['current_streak'] > 0:
        streak_data['current_streak'] = 0
        streak_data['freeze_active'] = False
    
    return jsonify({
        'success': True,
        'streak': streak_data
    }), 200


@bp.route('/reset', methods=['POST'])
def reset_streak():
    """Reset user's streak (admin function or user choice)"""
    data = request.get_json()
    user_id = data.get('user_id', 'default_user')
    
    streak_data = get_user_streak(user_id)
    streak_data['current_streak'] = 0
    streak_data['freeze_active'] = False
    
    return jsonify({
        'success': True,
        'streak': streak_data,
        'message': 'Streak reset'
    }), 200


@bp.route('/milestones', methods=['GET'])
def get_milestones():
    """Get streak milestones and progress"""
    user_id = request.args.get('user_id', 'default_user')
    
    streak_data = get_user_streak(user_id)
    current_streak = streak_data['current_streak']
    
    milestones = [
        {'days': 3, 'name': 'Getting Started', 'reward': 'Bronze Badge'},
        {'days': 7, 'name': 'Week Warrior', 'reward': '1 Freeze + 50 Points'},
        {'days': 14, 'name': 'Two Week Champion', 'reward': '2 Freezes + 100 Points'},
        {'days': 30, 'name': 'Month Master', 'reward': '3 Freezes + 300 Points'},
        {'days': 60, 'name': 'Elite Saver', 'reward': '5 Freezes + 500 Points'},
        {'days': 100, 'name': 'Century Club', 'reward': '10 Freezes + 1000 Points'},
        {'days': 365, 'name': 'Year Legend', 'reward': 'Platinum Badge + 5000 Points'},
    ]
    
    # Mark achieved milestones
    for milestone in milestones:
        milestone['achieved'] = current_streak >= milestone['days']
        milestone['progress'] = min(current_streak / milestone['days'], 1.0)
    
    # Find next milestone
    next_milestone = next((m for m in milestones if not m['achieved']), None)
    
    return jsonify({
        'success': True,
        'current_streak': current_streak,
        'longest_streak': streak_data['longest_streak'],
        'milestones': milestones,
        'next_milestone': next_milestone
    }), 200