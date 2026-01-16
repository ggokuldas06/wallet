# app/routes/risk_analysis.py - Fixed Risk analysis endpoints
from flask import Blueprint, jsonify
from app.services.risk_engine import calculate_sentinel_score, calculate_runway, get_latest_balance, calculate_burn_rate

bp = Blueprint('risk', __name__, url_prefix='/api/risk')

@bp.route('/analyze', methods=['POST'])
def analyze_financial_risk():
    """Analyze financial risk based on transactions"""
    from app.routes.transactions import transactions_db
    
    # If no transactions, return safe default state
    if not transactions_db or len(transactions_db) == 0:
        return jsonify({
            'success': True,
            'analysis': {
                'sentinel_score': 50,
                'current_balance': 0,
                'daily_burn_rate': 0,
                'runway_days': 0,
                'risk_mode': 'SAFE',
                'alerts': [{
                    'type': 'info',
                    'message': 'No transactions found',
                    'action': 'Add transactions to start tracking your financial health'
                }]
            }
        }), 200
    
    try:
        # Get risk analysis
        balance = get_latest_balance(transactions_db)
        burn_rate = calculate_burn_rate(transactions_db)
        runway = calculate_runway(balance, burn_rate)
        sentinel_score = calculate_sentinel_score(transactions_db)
        
        # Determine risk mode
        if runway < 3 or balance < 500:
            risk_mode = 'CRITICAL'
        elif runway < 7 or balance < 2000:
            risk_mode = 'WARNING'
        else:
            risk_mode = 'SAFE'
        
        # Generate alerts
        alerts = []
        
        if risk_mode == 'CRITICAL':
            alerts.append({
                'type': 'critical',
                'message': f'⚠️ Critical: Only {runway:.0f} days of runway remaining',
                'action': 'Reduce non-essential spending immediately'
            })
        elif risk_mode == 'WARNING':
            alerts.append({
                'type': 'warning',
                'message': f'⚡ Warning: {runway:.0f} days until money runs out',
                'action': 'Review your spending pattern'
            })
        
        if balance < 1000:
            alerts.append({
                'type': 'low_balance',
                'message': f'Balance is low: ₹{balance:.2f}',
                'action': 'Avoid unnecessary expenses'
            })
        
        return jsonify({
            'success': True,
            'analysis': {
                'sentinel_score': sentinel_score,
                'current_balance': balance,
                'daily_burn_rate': round(burn_rate, 2),
                'runway_days': round(runway, 1),
                'risk_mode': risk_mode,
                'alerts': alerts
            }
        }), 200
        
    except Exception as e:
        print(f"Error in risk analysis: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@bp.route('/sentinel', methods=['GET'])
def get_sentinel_score():
    """Get Sentinel Score"""
    from app.routes.transactions import transactions_db
    
    if not transactions_db:
        return jsonify({
            'sentinel_score': 50,
            'status': 'SAFE',
            'message': 'No transactions to analyze'
        }), 200
    
    try:
        score = calculate_sentinel_score(transactions_db)
        
        return jsonify({
            'sentinel_score': score,
            'status': 'SAFE' if score > 70 else 'WARNING' if score > 40 else 'CRITICAL'
        }), 200
        
    except Exception as e:
        print(f"Error calculating sentinel score: {str(e)}")
        return jsonify({
            'error': str(e)
        }), 500
