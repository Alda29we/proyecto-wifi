from fastapi import FastAPI, APIRouter, Depends, HTTPException, Request, Response
from fastapi.responses import StreamingResponse, FileResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
from bson import ObjectId
import secrets
from io import BytesIO

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

JWT_SECRET = os.environ.get('JWT_SECRET', secrets.token_hex(32))
JWT_ALGORITHM = "HS256"
ADMIN_EMAIL = os.environ.get('ADMIN_EMAIL', 'admin@wifiaudit.lab')
ADMIN_PASSWORD = os.environ.get('ADMIN_PASSWORD', 'admin123')

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode('utf-8'), salt)
    return hashed.decode('utf-8')

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))

def create_access_token(user_id: str, email: str) -> str:
    payload = {'sub': user_id, 'email': email, 'exp': datetime.now(timezone.utc) + timedelta(hours=24), 'type': 'access'}
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def create_refresh_token(user_id: str) -> str:
    payload = {'sub': user_id, 'exp': datetime.now(timezone.utc) + timedelta(days=7), 'type': 'refresh'}
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(request: Request) -> dict:
    token = request.cookies.get('access_token')
    if not token:
        auth_header = request.headers.get('Authorization', '')
        if auth_header.startswith('Bearer '):
            token = auth_header[7:]
    if not token:
        raise HTTPException(status_code=401, detail='Not authenticated')
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        if payload.get('type') != 'access':
            raise HTTPException(status_code=401, detail='Invalid token type')
        user = await db.users.find_one({'_id': ObjectId(payload['sub'])})
        if not user:
            raise HTTPException(status_code=401, detail='User not found')
        user['id'] = str(user.pop('_id'))
        user.pop('password_hash', None)
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail='Token expired')
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail='Invalid token')

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    model_config = ConfigDict(extra='ignore')
    id: str
    email: str
    name: str
    role: str
    created_at: datetime

class NetworkScan(BaseModel):
    model_config = ConfigDict(extra='ignore')
    id: str
    ssid: str
    bssid: str
    channel: int
    signal_strength: int
    encryption: str
    risk_level: str
    detected_at: datetime

class Device(BaseModel):
    model_config = ConfigDict(extra='ignore')
    id: str
    mac_address: str
    ip_address: Optional[str] = None
    device_type: str
    hostname: Optional[str] = None
    risk_level: str
    detected_at: datetime

class Vulnerability(BaseModel):
    model_config = ConfigDict(extra='ignore')
    id: str
    network_id: str
    severity: str
    title: str
    description: str
    cvss_score: float
    remediation: str
    detected_at: datetime

@api_router.post('/auth/register', response_model=UserResponse)
async def register(user_data: UserCreate, response: Response):
    email = user_data.email.lower()
    existing = await db.users.find_one({'email': email})
    if existing:
        raise HTTPException(status_code=400, detail='Email already registered')
    hashed = hash_password(user_data.password)
    user_doc = {
        'email': email,
        'password_hash': hashed,
        'name': user_data.name,
        'role': 'viewer',
        'created_at': datetime.now(timezone.utc)
    }
    result = await db.users.insert_one(user_doc)
    user_id = str(result.inserted_id)
    access_token = create_access_token(user_id, email)
    refresh_token = create_refresh_token(user_id)
    response.set_cookie(key='access_token', value=access_token, httponly=True, secure=False, samesite='lax', max_age=86400, path='/')
    response.set_cookie(key='refresh_token', value=refresh_token, httponly=True, secure=False, samesite='lax', max_age=604800, path='/')
    return UserResponse(id=user_id, email=email, name=user_data.name, role='viewer', created_at=user_doc['created_at'])

@api_router.post('/auth/login', response_model=UserResponse)
async def login(credentials: UserLogin, response: Response):
    email = credentials.email.lower()
    user = await db.users.find_one({'email': email})
    if not user or not verify_password(credentials.password, user['password_hash']):
        raise HTTPException(status_code=401, detail='Invalid email or password')
    user_id = str(user['_id'])
    access_token = create_access_token(user_id, email)
    refresh_token = create_refresh_token(user_id)
    response.set_cookie(key='access_token', value=access_token, httponly=True, secure=False, samesite='lax', max_age=86400, path='/')
    response.set_cookie(key='refresh_token', value=refresh_token, httponly=True, secure=False, samesite='lax', max_age=604800, path='/')
    return UserResponse(id=user_id, email=email, name=user['name'], role=user['role'], created_at=user['created_at'])

@api_router.post('/auth/logout')
async def logout(response: Response):
    response.delete_cookie(key='access_token', path='/')
    response.delete_cookie(key='refresh_token', path='/')
    return {'message': 'Logged out successfully'}

@api_router.get('/auth/me', response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    return UserResponse(**current_user)

@api_router.post('/networks/scan')
async def scan_networks(current_user: dict = Depends(get_current_user)):
    mock_networks = [
        {'ssid': 'CorpWiFi-Guest', 'bssid': '00:1A:2B:3C:4D:5E', 'channel': 6, 'signal_strength': -45, 'encryption': 'Open', 'risk_level': 'critical'},
        {'ssid': 'CorpWiFi-Main', 'bssid': '00:1A:2B:3C:4D:5F', 'channel': 11, 'signal_strength': -50, 'encryption': 'WPA2', 'risk_level': 'low'},
        {'ssid': 'HomeNetwork_2.4G', 'bssid': 'A4:B5:C6:D7:E8:F9', 'channel': 1, 'signal_strength': -65, 'encryption': 'WEP', 'risk_level': 'high'},
        {'ssid': 'IoT_Devices', 'bssid': 'B6:C7:D8:E9:FA:0B', 'channel': 3, 'signal_strength': -70, 'encryption': 'WPA3', 'risk_level': 'safe'},
        {'ssid': 'NeighborNet', 'bssid': 'C8:D9:EA:FB:0C:1D', 'channel': 9, 'signal_strength': -75, 'encryption': 'WPA2', 'risk_level': 'medium'},
    ]
    inserted_networks = []
    for net in mock_networks:
        net['detected_at'] = datetime.now(timezone.utc)
        net['user_id'] = current_user['id']
        result = await db.networks.insert_one(net)
        net['id'] = str(result.inserted_id)
        net.pop('_id', None)
        net.pop('user_id', None)
        inserted_networks.append(net)
    
    mock_vulnerabilities = [
        {'network_id': inserted_networks[0]['id'], 'severity': 'critical', 'title': 'Open Network - No Encryption', 'description': 'Network has no encryption, allowing anyone to intercept traffic', 'cvss_score': 9.8, 'remediation': 'Enable WPA3 or WPA2 encryption'},
        {'network_id': inserted_networks[2]['id'], 'severity': 'high', 'title': 'WEP Encryption Detected', 'description': 'WEP encryption is easily crackable and should not be used', 'cvss_score': 7.5, 'remediation': 'Upgrade to WPA2 or WPA3 encryption'},
        {'network_id': inserted_networks[4]['id'], 'severity': 'medium', 'title': 'Default SSID Pattern', 'description': 'SSID follows default naming pattern, may reveal router model', 'cvss_score': 4.3, 'remediation': 'Change SSID to custom name'},
    ]
    for vuln in mock_vulnerabilities:
        vuln['detected_at'] = datetime.now(timezone.utc)
        vuln['user_id'] = current_user['id']
        await db.vulnerabilities.insert_one(vuln)
    
    return {'message': 'Network scan completed', 'networks_found': len(inserted_networks), 'vulnerabilities_found': len(mock_vulnerabilities)}

@api_router.get('/networks')
async def get_networks(current_user: dict = Depends(get_current_user)):
    networks = await db.networks.find({'user_id': current_user['id']}, {'_id': 0}).sort('detected_at', -1).limit(50).to_list(50)
    for net in networks:
        net['id'] = net.get('id', str(ObjectId()))
    return networks

@api_router.get('/devices')
async def get_devices(current_user: dict = Depends(get_current_user)):
    mock_devices = [
        {'id': str(ObjectId()), 'mac_address': 'AA:BB:CC:DD:EE:01', 'ip_address': '192.168.1.10', 'device_type': 'laptop', 'hostname': 'DESKTOP-ADMIN', 'risk_level': 'low', 'detected_at': datetime.now(timezone.utc)},
        {'id': str(ObjectId()), 'mac_address': 'AA:BB:CC:DD:EE:02', 'ip_address': '192.168.1.15', 'device_type': 'mobile', 'hostname': 'iPhone-12', 'risk_level': 'low', 'detected_at': datetime.now(timezone.utc)},
        {'id': str(ObjectId()), 'mac_address': 'AA:BB:CC:DD:EE:03', 'ip_address': '192.168.1.20', 'device_type': 'iot', 'hostname': 'SmartCamera-01', 'risk_level': 'high', 'detected_at': datetime.now(timezone.utc)},
        {'id': str(ObjectId()), 'mac_address': 'AA:BB:CC:DD:EE:04', 'ip_address': '192.168.1.25', 'device_type': 'iot', 'hostname': 'SmartSpeaker', 'risk_level': 'medium', 'detected_at': datetime.now(timezone.utc)},
    ]
    return mock_devices

@api_router.get('/vulnerabilities')
async def get_vulnerabilities(current_user: dict = Depends(get_current_user)):
    vulns = await db.vulnerabilities.find({'user_id': current_user['id']}, {'_id': 0}).sort('detected_at', -1).to_list(100)
    for vuln in vulns:
        vuln['id'] = vuln.get('id', str(ObjectId()))
    return vulns

@api_router.get('/analysis/dashboard-stats')
async def get_dashboard_stats(current_user: dict = Depends(get_current_user)):
    networks = await db.networks.count_documents({'user_id': current_user['id']})
    vulns = await db.vulnerabilities.find({'user_id': current_user['id']}).to_list(1000)
    critical = sum(1 for v in vulns if v.get('severity') == 'critical')
    high = sum(1 for v in vulns if v.get('severity') == 'high')
    medium = sum(1 for v in vulns if v.get('severity') == 'medium')
    low = sum(1 for v in vulns if v.get('severity') == 'low')
    security_score = max(0, 100 - (critical * 20 + high * 10 + medium * 5 + low * 2))
    return {
        'security_score': security_score,
        'networks_detected': networks,
        'devices_active': 4,
        'vulnerabilities': {'critical': critical, 'high': high, 'medium': medium, 'low': low},
        'network_status': 'critical' if critical > 0 else 'risky' if high > 0 else 'secure'
    }

@api_router.get('/analysis/traffic-data')
async def get_traffic_data():
    return {
        'protocols': [
            {'name': 'HTTPS', 'value': 45},
            {'name': 'HTTP', 'value': 25},
            {'name': 'DNS', 'value': 15},
            {'name': 'ARP', 'value': 10},
            {'name': 'Other', 'value': 5}
        ],
        'timeline': [
            {'time': '00:00', 'packets': 120},
            {'time': '04:00', 'packets': 80},
            {'time': '08:00', 'packets': 200},
            {'time': '12:00', 'packets': 350},
            {'time': '16:00', 'packets': 280},
            {'time': '20:00', 'packets': 180}
        ]
    }

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=[os.environ.get('FRONTEND_URL', 'http://localhost:3000')],
    allow_methods=['*'],
    allow_headers=['*'],
)

@app.on_event('startup')
async def startup_event():
    await db.users.create_index('email', unique=True)
    admin_email = ADMIN_EMAIL
    admin_password = ADMIN_PASSWORD
    existing = await db.users.find_one({'email': admin_email})
    if existing is None:
        hashed = hash_password(admin_password)
        await db.users.insert_one({'email': admin_email, 'password_hash': hashed, 'name': 'Admin', 'role': 'admin', 'created_at': datetime.now(timezone.utc)})
        logger.info(f'Admin user created: {admin_email}')
    elif not verify_password(admin_password, existing['password_hash']):
        await db.users.update_one({'email': admin_email}, {'$set': {'password_hash': hash_password(admin_password)}})
        logger.info('Admin password updated')
    
    Path('/app/memory').mkdir(exist_ok=True)
    with open('/app/memory/test_credentials.md', 'w') as f:
        f.write(f'''# Test Credentials\n\n## Admin Account\n- Email: {admin_email}\n- Password: {admin_password}\n- Role: admin\n\n## Endpoints\n- POST /api/auth/register\n- POST /api/auth/login\n- POST /api/auth/logout\n- GET /api/auth/me\n- POST /api/networks/scan\n- GET /api/networks\n- GET /api/devices\n- GET /api/vulnerabilities\n- GET /api/analysis/dashboard-stats\n- GET /api/analysis/traffic-data\n''')

@app.on_event('shutdown')
async def shutdown_db_client():
    client.close()