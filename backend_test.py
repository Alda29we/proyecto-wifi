#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime

class WiFiAuditAPITester:
    def __init__(self, base_url="https://cyber-dashboard-21.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.session = requests.Session()
        self.session.headers.update({'Content-Type': 'application/json'})
        self.tests_run = 0
        self.tests_passed = 0
        self.user_data = None
        self.admin_credentials = {
            "email": "admin@wifiaudit.lab",
            "password": "admin123"
        }

    def log_test(self, name, success, details=""):
        """Log test results"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED {details}")
        else:
            print(f"❌ {name} - FAILED {details}")
        return success

    def test_register_new_user(self):
        """Test user registration"""
        test_user = {
            "email": f"test_user_{datetime.now().strftime('%H%M%S')}@test.com",
            "password": "TestPass123!",
            "name": "Test User"
        }
        
        try:
            response = self.session.post(f"{self.base_url}/auth/register", json=test_user)
            success = response.status_code == 200
            if success:
                data = response.json()
                self.user_data = data
                return self.log_test("User Registration", True, f"User ID: {data.get('id')}")
            else:
                return self.log_test("User Registration", False, f"Status: {response.status_code}, Response: {response.text}")
        except Exception as e:
            return self.log_test("User Registration", False, f"Exception: {str(e)}")

    def test_admin_login(self):
        """Test admin login"""
        try:
            response = self.session.post(f"{self.base_url}/auth/login", json=self.admin_credentials)
            success = response.status_code == 200
            if success:
                data = response.json()
                return self.log_test("Admin Login", True, f"Role: {data.get('role')}")
            else:
                return self.log_test("Admin Login", False, f"Status: {response.status_code}, Response: {response.text}")
        except Exception as e:
            return self.log_test("Admin Login", False, f"Exception: {str(e)}")

    def test_get_current_user(self):
        """Test getting current user info"""
        try:
            response = self.session.get(f"{self.base_url}/auth/me")
            success = response.status_code == 200
            if success:
                data = response.json()
                return self.log_test("Get Current User", True, f"Email: {data.get('email')}")
            else:
                return self.log_test("Get Current User", False, f"Status: {response.status_code}")
        except Exception as e:
            return self.log_test("Get Current User", False, f"Exception: {str(e)}")

    def test_network_scan(self):
        """Test network scanning"""
        try:
            response = self.session.post(f"{self.base_url}/networks/scan")
            success = response.status_code == 200
            if success:
                data = response.json()
                networks_found = data.get('networks_found', 0)
                vulns_found = data.get('vulnerabilities_found', 0)
                return self.log_test("Network Scan", True, f"Networks: {networks_found}, Vulnerabilities: {vulns_found}")
            else:
                return self.log_test("Network Scan", False, f"Status: {response.status_code}")
        except Exception as e:
            return self.log_test("Network Scan", False, f"Exception: {str(e)}")

    def test_get_networks(self):
        """Test getting networks list"""
        try:
            response = self.session.get(f"{self.base_url}/networks")
            success = response.status_code == 200
            if success:
                data = response.json()
                return self.log_test("Get Networks", True, f"Count: {len(data)}")
            else:
                return self.log_test("Get Networks", False, f"Status: {response.status_code}")
        except Exception as e:
            return self.log_test("Get Networks", False, f"Exception: {str(e)}")

    def test_get_devices(self):
        """Test getting devices list"""
        try:
            response = self.session.get(f"{self.base_url}/devices")
            success = response.status_code == 200
            if success:
                data = response.json()
                return self.log_test("Get Devices", True, f"Count: {len(data)}")
            else:
                return self.log_test("Get Devices", False, f"Status: {response.status_code}")
        except Exception as e:
            return self.log_test("Get Devices", False, f"Exception: {str(e)}")

    def test_get_vulnerabilities(self):
        """Test getting vulnerabilities list"""
        try:
            response = self.session.get(f"{self.base_url}/vulnerabilities")
            success = response.status_code == 200
            if success:
                data = response.json()
                return self.log_test("Get Vulnerabilities", True, f"Count: {len(data)}")
            else:
                return self.log_test("Get Vulnerabilities", False, f"Status: {response.status_code}")
        except Exception as e:
            return self.log_test("Get Vulnerabilities", False, f"Exception: {str(e)}")

    def test_dashboard_stats(self):
        """Test dashboard statistics"""
        try:
            response = self.session.get(f"{self.base_url}/analysis/dashboard-stats")
            success = response.status_code == 200
            if success:
                data = response.json()
                score = data.get('security_score', 0)
                return self.log_test("Dashboard Stats", True, f"Security Score: {score}")
            else:
                return self.log_test("Dashboard Stats", False, f"Status: {response.status_code}")
        except Exception as e:
            return self.log_test("Dashboard Stats", False, f"Exception: {str(e)}")

    def test_traffic_data(self):
        """Test traffic analysis data"""
        try:
            response = self.session.get(f"{self.base_url}/analysis/traffic-data")
            success = response.status_code == 200
            if success:
                data = response.json()
                protocols = len(data.get('protocols', []))
                timeline = len(data.get('timeline', []))
                return self.log_test("Traffic Data", True, f"Protocols: {protocols}, Timeline points: {timeline}")
            else:
                return self.log_test("Traffic Data", False, f"Status: {response.status_code}")
        except Exception as e:
            return self.log_test("Traffic Data", False, f"Exception: {str(e)}")

    def test_logout(self):
        """Test user logout"""
        try:
            response = self.session.post(f"{self.base_url}/auth/logout")
            success = response.status_code == 200
            return self.log_test("Logout", success, f"Status: {response.status_code}")
        except Exception as e:
            return self.log_test("Logout", False, f"Exception: {str(e)}")

    def test_protected_route_access(self):
        """Test access to protected route without authentication"""
        # Create new session without cookies
        test_session = requests.Session()
        try:
            response = test_session.get(f"{self.base_url}/auth/me")
            success = response.status_code == 401
            return self.log_test("Protected Route Access (Unauthenticated)", success, f"Status: {response.status_code}")
        except Exception as e:
            return self.log_test("Protected Route Access (Unauthenticated)", False, f"Exception: {str(e)}")

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting WiFi Audit Lab API Tests")
        print("=" * 50)
        
        # Test authentication flow
        self.test_register_new_user()
        self.test_admin_login()
        self.test_get_current_user()
        
        # Test core functionality
        self.test_network_scan()
        self.test_get_networks()
        self.test_get_devices()
        self.test_get_vulnerabilities()
        self.test_dashboard_stats()
        self.test_traffic_data()
        
        # Test logout and protection
        self.test_logout()
        self.test_protected_route_access()
        
        # Print summary
        print("\n" + "=" * 50)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} passed")
        success_rate = (self.tests_passed / self.tests_run) * 100 if self.tests_run > 0 else 0
        print(f"📈 Success Rate: {success_rate:.1f}%")
        
        return self.tests_passed == self.tests_run

def main():
    tester = WiFiAuditAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())