import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    SECRET_KEY = os.getenv('SECRET_KEY', 'dev-secret-key-change-in-production')
    DEBUG = os.getenv('DEBUG', 'true').lower() == 'true'
    
    # Risk thresholds
    CRITICAL_BALANCE_THRESHOLD = 500
    WARNING_BALANCE_THRESHOLD = 2000
    CRITICAL_RUNWAY_DAYS = 3
    WARNING_RUNWAY_DAYS = 7