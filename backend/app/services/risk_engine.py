# app/services/risk_engine.py - Fixed Risk calculation logic
from datetime import datetime, timedelta

def calculate_sentinel_score(transactions):
    """Calculate Sentinel Score (0-100)"""
    if not transactions or len(transactions) == 0:
        return 50
    
    try:
        # Get latest balance
        latest_balance = get_latest_balance(transactions)
        
        # Calculate burn rate
        burn_rate = calculate_burn_rate(transactions)
        
        # Calculate runway
        runway = calculate_runway(latest_balance, burn_rate)
        
        # Score calculation
        balance_score = min(latest_balance / 5000 * 40, 40)
        runway_score = min(runway / 30 * 40, 40)
        stability_score = 20
        
        total_score = balance_score + runway_score + stability_score
        
        return round(min(max(total_score, 0), 100))
    except Exception as e:
        print(f"Error calculating sentinel score: {str(e)}")
        return 50


def calculate_burn_rate(transactions):
    """Calculate average daily spending"""
    try:
        if not transactions:
            return 0
        
        debits = [t for t in transactions if t.get('type') == 'debit' and t.get('amount')]
        
        if not debits:
            return 0
        
        total_debit = sum(float(t.get('amount', 0)) for t in debits)
        days = max(len(debits), 1)  # At least 1 day
        
        return total_debit / days
    except Exception as e:
        print(f"Error calculating burn rate: {str(e)}")
        return 0


def calculate_runway(balance, burn_rate):
    """Calculate how many days money will last"""
    try:
        balance = float(balance) if balance else 0
        burn_rate = float(burn_rate) if burn_rate else 0
        
        if burn_rate == 0:
            return 999
        
        if balance <= 0:
            return 0
        
        runway = balance / burn_rate
        return max(runway, 0)
    except Exception as e:
        print(f"Error calculating runway: {str(e)}")
        return 0


def get_latest_balance(transactions):
    """Get the most recent balance from transactions"""
    try:
        if not transactions:
            return 0
        
        # Get all transactions with balance
        balances = []
        for t in transactions:
            if t.get('balance') is not None:
                try:
                    balances.append(float(t['balance']))
                except (ValueError, TypeError):
                    continue
        
        if balances:
            return balances[-1]
        
        # If no balance found, calculate from credits and debits
        total_credits = sum(float(t.get('amount', 0)) for t in transactions if t.get('type') == 'credit')
        total_debits = sum(float(t.get('amount', 0)) for t in transactions if t.get('type') == 'debit')
        
        return max(total_credits - total_debits, 0)
    except Exception as e:
        print(f"Error getting latest balance: {str(e)}")
        return 0


def analyze_risk(transactions):
    """Comprehensive risk analysis"""
    try:
        if not transactions:
            return {
                'sentinel_score': 50,
                'current_balance': 0,
                'daily_burn_rate': 0,
                'runway_days': 0,
                'risk_mode': 'SAFE',
                'alerts': [{
                    'type': 'info',
                    'message': 'No transactions to analyze',
                    'action': 'Add transactions to start tracking'
                }]
            }
        
        sentinel_score = calculate_sentinel_score(transactions)
        balance = get_latest_balance(transactions)
        burn_rate = calculate_burn_rate(transactions)
        runway = calculate_runway(balance, burn_rate)
        
        # Determine risk mode
        if runway < 3 or balance < 500:
            risk_mode = 'CRITICAL'
        elif runway < 7 or balance < 2000:
            risk_mode = 'WARNING'
        else:
            risk_mode = 'SAFE'
        
        return {
            'sentinel_score': sentinel_score,
            'current_balance': balance,
            'daily_burn_rate': round(burn_rate, 2),
            'runway_days': round(runway, 1),
            'risk_mode': risk_mode,
            'alerts': generate_alerts(risk_mode, balance, runway)
        }
    except Exception as e:
        print(f"Error in analyze_risk: {str(e)}")
        return {
            'sentinel_score': 50,
            'current_balance': 0,
            'daily_burn_rate': 0,
            'runway_days': 0,
            'risk_mode': 'SAFE',
            'alerts': [{
                'type': 'error',
                'message': 'Error analyzing risk',
                'action': 'Please try again'
            }]
        }


def generate_alerts(risk_mode, balance, runway):
    """Generate appropriate alerts based on risk"""
    alerts = []
    
    try:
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
        else:
            alerts.append({
                'type': 'success',
                'message': '✅ Your finances are looking good',
                'action': 'Keep up the good work!'
            })
        
        if balance < 1000 and balance > 0:
            alerts.append({
                'type': 'low_balance',
                'message': f'Balance is low: ₹{balance:.2f}',
                'action': 'Avoid unnecessary expenses'
            })
    except Exception as e:
        print(f"Error generating alerts: {str(e)}")
    
    return alerts