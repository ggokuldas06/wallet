from flask import Blueprint, request, jsonify
from app.services.sms_parser import parse_transaction_sms
from app.services.risk_engine import analyze_risk

bp = Blueprint('transactions', __name__, url_prefix='/api/transactions')

# In-memory storage for MVP (replace with database later)
transactions_db = []

@bp.route('/parse', methods=['POST'])
def parse_sms():
    """Parse SMS transaction data"""
    data = request.get_json()
    sms_text = data.get('sms_text', '')
    
    if not sms_text:
        return jsonify({'error': 'SMS text is required'}), 400
    
    parsed_transaction = parse_transaction_sms(sms_text)
    
    if parsed_transaction:
        transactions_db.append(parsed_transaction)
        return jsonify({
            'success': True,
            'transaction': parsed_transaction
        }), 200
    else:
        return jsonify({'error': 'Could not parse transaction'}), 400


@bp.route('/all', methods=['GET'])
def get_all_transactions():
    """Get all transactions"""
    return jsonify({
        'success': True,
        'transactions': transactions_db,
        'count': len(transactions_db)
    }), 200


@bp.route('/summary', methods=['GET'])
def get_summary():
    """Get spending summary"""
    total_debits = sum(t['amount'] for t in transactions_db if t['type'] == 'debit')
    total_credits = sum(t['amount'] for t in transactions_db if t['type'] == 'credit')
    
    return jsonify({
        'total_debits': total_debits,
        'total_credits': total_credits,
        'net_balance': total_credits - total_debits,
        'transaction_count': len(transactions_db)
    }), 200
