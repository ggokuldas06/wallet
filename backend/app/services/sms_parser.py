import re
from datetime import datetime

def parse_transaction_sms(sms_text):
    """
    Parse bank/UPI SMS to extract transaction details
    Supports common Indian bank SMS formats
    """
    transaction = {
        'raw_sms': sms_text,
        'timestamp': datetime.now().isoformat(),
        'amount': None,
        'type': None,
        'merchant': None,
        'balance': None,
        'category': 'uncategorized'
    }
    
    # Extract amount
    amount_pattern = r'(?:Rs\.?|INR|₹)\s*(\d+(?:,\d+)*(?:\.\d{2})?)'
    amount_match = re.search(amount_pattern, sms_text, re.IGNORECASE)
    if amount_match:
        amount_str = amount_match.group(1).replace(',', '')
        transaction['amount'] = float(amount_str)
    
    # Determine transaction type
    if any(word in sms_text.lower() for word in ['debited', 'debit', 'paid', 'spent', 'withdrawn']):
        transaction['type'] = 'debit'
    elif any(word in sms_text.lower() for word in ['credited', 'credit', 'received', 'deposited']):
        transaction['type'] = 'credit'
    
    # Extract balance
    balance_pattern = r'(?:bal|balance|avbl|available).*?(?:rs\.?|inr|₹)\s*(\d+(?:,\d+)*(?:\.\d{2})?)'
    balance_match = re.search(balance_pattern, sms_text, re.IGNORECASE)
    if balance_match:
        balance_str = balance_match.group(1).replace(',', '')
        transaction['balance'] = float(balance_str)
    
    # Extract merchant (simple pattern)
    merchant_pattern = r'(?:at|to|from)\s+([A-Z][A-Za-z\s]+?)(?:\s+on|\s+dated|\.|\s+UPI)'
    merchant_match = re.search(merchant_pattern, sms_text)
    if merchant_match:
        transaction['merchant'] = merchant_match.group(1).strip()
    
    # Auto-categorize based on merchant
    transaction['category'] = categorize_transaction(transaction['merchant'])
    
    return transaction if transaction['amount'] else None


def categorize_transaction(merchant):
    """Categorize transaction based on merchant name"""
    if not merchant:
        return 'uncategorized'
    
    merchant_lower = merchant.lower()
    
    categories = {
        'food': ['swiggy', 'zomato', 'restaurant', 'cafe', 'food', 'dominos', 'pizza'],
        'transport': ['uber', 'ola', 'rapido', 'metro', 'petrol', 'fuel'],
        'shopping': ['amazon', 'flipkart', 'myntra', 'ajio', 'store'],
        'utilities': ['electricity', 'water', 'gas', 'recharge', 'mobile'],
        'entertainment': ['netflix', 'spotify', 'prime', 'movie', 'bookmyshow']
    }
    
    for category, keywords in categories.items():
        if any(keyword in merchant_lower for keyword in keywords):
            return category
    
    return 'others'