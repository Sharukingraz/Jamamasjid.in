import requests
import sys
import json
from datetime import datetime

class MasjidAPITester:
    def __init__(self, base_url="https://ummah-connect-21.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        if headers:
            test_headers.update(headers)
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json() if response.content else {}
                    if response_data:
                        print(f"   Response keys: {list(response_data.keys()) if isinstance(response_data, dict) else 'Non-dict response'}")
                except:
                    print(f"   Response: {response.text[:100]}...")
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}")
                self.failed_tests.append({
                    'test': name,
                    'expected': expected_status,
                    'actual': response.status_code,
                    'response': response.text[:200]
                })

            return success, response.json() if success and response.content else {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.failed_tests.append({
                'test': name,
                'error': str(e)
            })
            return False, {}

    def test_admin_login(self):
        """Test admin login and get token"""
        print("\n🔐 Testing Admin Authentication...")
        success, response = self.run_test(
            "Admin Login",
            "POST",
            "admin/login",
            200,
            data={"username": "admin", "password": "admin123"}
        )
        if success and 'access_token' in response:
            self.token = response['access_token']
            print(f"✅ Admin token obtained: {self.token[:20]}...")
            return True
        return False

    def test_prayer_times_api(self):
        """Test prayer times endpoints"""
        print("\n🕌 Testing Prayer Times API...")
        
        # Get prayer times
        success, prayer_data = self.run_test(
            "Get Prayer Times",
            "GET",
            "prayer-times",
            200
        )
        
        if success and prayer_data:
            print(f"   Prayer times location: {prayer_data.get('location', 'N/A')}")
            print(f"   Fajr: {prayer_data.get('fajr', 'N/A')}")
            print(f"   Dhuhr: {prayer_data.get('dhuhr', 'N/A')}")
            print(f"   Asr: {prayer_data.get('asr', 'N/A')}")
            print(f"   Maghrib: {prayer_data.get('maghrib', 'N/A')}")
            print(f"   Isha: {prayer_data.get('isha', 'N/A')}")
        
        # Update prayer times (requires admin token)
        if self.token:
            update_data = {
                "fajr": "05:30",
                "dhuhr": "12:30", 
                "asr": "16:00",
                "maghrib": "18:15",
                "isha": "19:30",
                "location": "Khorad Mahagama Godda, Jharkhand"
            }
            
            success, _ = self.run_test(
                "Update Prayer Times",
                "POST",
                "prayer-times",
                200,
                data=update_data
            )

    def test_slider_api(self):
        """Test hero slider endpoints"""
        print("\n🖼️ Testing Hero Slider API...")
        
        # Get slider items
        success, slider_data = self.run_test(
            "Get Slider Items",
            "GET",
            "slider",
            200
        )
        
        if success:
            print(f"   Slider items count: {len(slider_data) if isinstance(slider_data, list) else 'N/A'}")
        
        # Test admin slider operations
        if self.token:
            # Create slider item
            create_data = {
                "image_url": "https://example.com/test-image.jpg",
                "title": "Test Slide",
                "message": "Test message",
                "order": 1
            }
            
            success, new_item = self.run_test(
                "Create Slider Item",
                "POST",
                "slider",
                200,
                data=create_data
            )
            
            if success and 'id' in new_item:
                item_id = new_item['id']
                print(f"   Created slider item ID: {item_id}")
                
                # Update slider item
                update_data = {
                    "title": "Updated Test Slide",
                    "message": "Updated test message"
                }
                
                success, _ = self.run_test(
                    "Update Slider Item",
                    "PUT",
                    f"slider/{item_id}",
                    200,
                    data=update_data
                )
                
                # Delete slider item
                success, _ = self.run_test(
                    "Delete Slider Item",
                    "DELETE",
                    f"slider/{item_id}",
                    200
                )

    def test_ramzan_challenge_api(self):
        """Test Ramzan challenge endpoints"""
        print("\n🌙 Testing Ramzan Challenge API...")
        
        # Get Ramzan challenges
        success, challenges_data = self.run_test(
            "Get Ramzan Challenges",
            "GET",
            "ramzan-challenge",
            200
        )
        
        if success and isinstance(challenges_data, list):
            print(f"   Ramzan challenges count: {len(challenges_data)}")
            if challenges_data:
                first_challenge = challenges_data[0]
                print(f"   First challenge day: {first_challenge.get('day', 'N/A')}")
                print(f"   Challenges: {first_challenge.get('challenges', [])}")

    def test_user_progress_api(self):
        """Test user progress endpoints"""
        print("\n👤 Testing User Progress API...")
        
        test_user_id = f"test_user_{datetime.now().strftime('%H%M%S')}"
        
        # Get user progress (should be empty initially)
        success, progress_data = self.run_test(
            "Get User Progress (Empty)",
            "GET",
            f"ramzan-progress/{test_user_id}",
            200
        )
        
        if success:
            print(f"   Initial progress count: {len(progress_data) if isinstance(progress_data, list) else 'N/A'}")
        
        # Update user progress
        progress_update = {
            "user_id": test_user_id,
            "day": 1,
            "completed_challenges": ["5 Times Prayer", "Quran Recitation"]
        }
        
        success, new_progress = self.run_test(
            "Update User Progress",
            "POST",
            "ramzan-progress",
            200,
            data=progress_update
        )
        
        if success:
            print(f"   Updated progress for day: {new_progress.get('day', 'N/A')}")
            print(f"   Completed challenges: {new_progress.get('completed_challenges', [])}")
        
        # Get updated progress
        success, updated_progress = self.run_test(
            "Get Updated User Progress",
            "GET",
            f"ramzan-progress/{test_user_id}",
            200
        )
        
        if success and isinstance(updated_progress, list) and len(updated_progress) > 0:
            print(f"   Retrieved progress count: {len(updated_progress)}")

    def test_unauthorized_access(self):
        """Test endpoints that require authentication without token"""
        print("\n🚫 Testing Unauthorized Access...")
        
        # Temporarily remove token
        temp_token = self.token
        self.token = None
        
        # Try to update prayer times without token
        update_data = {
            "fajr": "05:30",
            "dhuhr": "12:30",
            "asr": "16:00", 
            "maghrib": "18:15",
            "isha": "19:30",
            "location": "Test Location"
        }
        
        success, _ = self.run_test(
            "Unauthorized Prayer Times Update",
            "POST",
            "prayer-times",
            401,  # Expecting unauthorized
            data=update_data
        )
        
        # Try to create slider item without token
        create_data = {
            "image_url": "https://example.com/test.jpg",
            "title": "Unauthorized Test"
        }
        
        success, _ = self.run_test(
            "Unauthorized Slider Creation",
            "POST",
            "slider", 
            401,  # Expecting unauthorized
            data=create_data
        )
        
        # Restore token
        self.token = temp_token

def main():
    print("🕌 Starting Masjid Website API Testing...")
    print("=" * 60)
    
    # Setup
    tester = MasjidAPITester()
    
    # Test admin authentication
    if not tester.test_admin_login():
        print("\n❌ Admin login failed, continuing with public API tests only")
    
    # Test all API endpoints
    tester.test_prayer_times_api()
    tester.test_slider_api()
    tester.test_ramzan_challenge_api()
    tester.test_user_progress_api()
    tester.test_unauthorized_access()
    
    # Print results
    print("\n" + "=" * 60)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.failed_tests:
        print(f"\n❌ Failed Tests ({len(tester.failed_tests)}):")
        for failure in tester.failed_tests:
            print(f"   - {failure.get('test', 'Unknown')}: {failure.get('error', failure.get('response', 'Unknown error'))}")
    
    success_rate = (tester.tests_passed / tester.tests_run * 100) if tester.tests_run > 0 else 0
    print(f"\n📈 Success Rate: {success_rate:.1f}%")
    
    if success_rate >= 80:
        print("✅ Backend APIs are working well!")
        return 0
    else:
        print("❌ Backend has significant issues that need attention")
        return 1

if __name__ == "__main__":
    sys.exit(main())