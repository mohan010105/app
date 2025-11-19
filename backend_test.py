#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime
import uuid

class NotesAPITester:
    def __init__(self, base_url="https://notestack-app.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=10)

            success = response.status_code == expected_status
            
            if success:
                self.log_test(name, True)
                try:
                    return True, response.json() if response.content else {}
                except:
                    return True, {}
            else:
                error_msg = f"Expected {expected_status}, got {response.status_code}"
                try:
                    error_detail = response.json()
                    error_msg += f" - {error_detail}"
                except:
                    error_msg += f" - {response.text[:200]}"
                
                self.log_test(name, False, error_msg)
                return False, {}

        except Exception as e:
            self.log_test(name, False, f"Request failed: {str(e)}")
            return False, {}

    def test_health_check(self):
        """Test API health check"""
        return self.run_test("API Health Check", "GET", "", 200)

    def test_signup(self):
        """Test user signup"""
        timestamp = datetime.now().strftime('%H%M%S')
        test_user = {
            "email": f"test_user_{timestamp}@example.com",
            "password": "TestPass123!",
            "name": f"Test User {timestamp}"
        }
        
        success, response = self.run_test(
            "User Signup",
            "POST",
            "auth/signup",
            201,
            data=test_user
        )
        
        if success and 'access_token' in response:
            self.token = response['access_token']
            self.user_id = response['user']['id']
            self.test_user = test_user
            return True
        return False

    def test_login(self):
        """Test user login with existing credentials"""
        if not hasattr(self, 'test_user'):
            self.log_test("User Login", False, "No test user available")
            return False
            
        login_data = {
            "email": self.test_user["email"],
            "password": self.test_user["password"]
        }
        
        success, response = self.run_test(
            "User Login",
            "POST",
            "auth/login",
            200,
            data=login_data
        )
        
        if success and 'access_token' in response:
            self.token = response['access_token']
            return True
        return False

    def test_profile(self):
        """Test get user profile"""
        success, response = self.run_test(
            "Get User Profile",
            "GET",
            "auth/profile",
            200
        )
        return success

    def test_create_note(self):
        """Test creating a note"""
        note_data = {
            "title": "Test Note",
            "content": "This is a test note content for API testing.",
            "tags": ["test", "api", "automation"]
        }
        
        success, response = self.run_test(
            "Create Note",
            "POST",
            "notes",
            201,
            data=note_data
        )
        
        if success and 'id' in response:
            self.test_note_id = response['id']
            return True
        return False

    def test_get_notes(self):
        """Test getting all notes"""
        success, response = self.run_test(
            "Get All Notes",
            "GET",
            "notes",
            200
        )
        
        if success and isinstance(response, list):
            print(f"   Found {len(response)} notes")
            return True
        return False

    def test_get_single_note(self):
        """Test getting a single note"""
        if not hasattr(self, 'test_note_id'):
            self.log_test("Get Single Note", False, "No test note available")
            return False
            
        success, response = self.run_test(
            "Get Single Note",
            "GET",
            f"notes/{self.test_note_id}",
            200
        )
        return success

    def test_search_notes(self):
        """Test search functionality"""
        success, response = self.run_test(
            "Search Notes",
            "GET",
            "notes?search=test",
            200
        )
        return success

    def test_filter_notes_by_tag(self):
        """Test filter by tag functionality"""
        success, response = self.run_test(
            "Filter Notes by Tag",
            "GET",
            "notes?tag=test",
            200
        )
        return success

    def test_update_note(self):
        """Test updating a note"""
        if not hasattr(self, 'test_note_id'):
            self.log_test("Update Note", False, "No test note available")
            return False
            
        update_data = {
            "title": "Updated Test Note",
            "content": "This note has been updated via API testing.",
            "tags": ["updated", "test"]
        }
        
        success, response = self.run_test(
            "Update Note",
            "PUT",
            f"notes/{self.test_note_id}",
            200,
            data=update_data
        )
        return success

    def test_delete_note(self):
        """Test deleting a note"""
        if not hasattr(self, 'test_note_id'):
            self.log_test("Delete Note", False, "No test note available")
            return False
            
        success, response = self.run_test(
            "Delete Note",
            "DELETE",
            f"notes/{self.test_note_id}",
            204
        )
        return success

    def test_invalid_token(self):
        """Test API with invalid token"""
        original_token = self.token
        self.token = "invalid_token_12345"
        
        success, response = self.run_test(
            "Invalid Token Test",
            "GET",
            "auth/profile",
            401
        )
        
        self.token = original_token
        return success

    def test_duplicate_signup(self):
        """Test signup with existing email"""
        if not hasattr(self, 'test_user'):
            self.log_test("Duplicate Signup Test", False, "No test user available")
            return False
            
        success, response = self.run_test(
            "Duplicate Signup Test",
            "POST",
            "auth/signup",
            400,
            data=self.test_user
        )
        return success

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting Notes API Testing...")
        print(f"📍 Base URL: {self.base_url}")
        print("=" * 60)

        # Test sequence
        tests = [
            self.test_health_check,
            self.test_signup,
            self.test_login,
            self.test_profile,
            self.test_create_note,
            self.test_get_notes,
            self.test_get_single_note,
            self.test_search_notes,
            self.test_filter_notes_by_tag,
            self.test_update_note,
            self.test_delete_note,
            self.test_invalid_token,
            self.test_duplicate_signup
        ]

        for test in tests:
            try:
                test()
            except Exception as e:
                self.log_test(test.__name__, False, f"Test execution error: {str(e)}")

        # Print summary
        print("\n" + "=" * 60)
        print(f"📊 Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        print(f"✅ Success Rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        if self.tests_passed < self.tests_run:
            print("\n❌ Failed Tests:")
            for result in self.test_results:
                if not result['success']:
                    print(f"   - {result['test']}: {result['details']}")

        return self.tests_passed == self.tests_run

def main():
    """Main test execution"""
    tester = NotesAPITester()
    success = tester.run_all_tests()
    
    # Save detailed results
    with open('/app/backend_test_results.json', 'w') as f:
        json.dump({
            'timestamp': datetime.now().isoformat(),
            'total_tests': tester.tests_run,
            'passed_tests': tester.tests_passed,
            'success_rate': (tester.tests_passed/tester.tests_run)*100 if tester.tests_run > 0 else 0,
            'results': tester.test_results
        }, f, indent=2)
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())