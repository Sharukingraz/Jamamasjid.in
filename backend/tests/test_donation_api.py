"""
Test Donation API endpoints for Masjid Website
- POST /api/donations - Submit donation
- GET /api/admin/donations - Admin get all donations
- PUT /api/admin/donations/{id}/status - Admin update status
- DELETE /api/admin/donations/{id} - Admin delete donation
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

class TestDonationAPI:
    """Donation endpoint tests"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Setup test data and get admin token"""
        self.base_url = BASE_URL
        self.admin_token = None
        self.test_donation_id = None
        
        # Login as admin
        login_response = requests.post(
            f"{self.base_url}/api/admin/login",
            json={"username": "admin", "password": "admin123"}
        )
        if login_response.status_code == 200:
            self.admin_token = login_response.json().get("access_token")
        
        yield
        
        # Cleanup: Delete test donation if created
        if self.test_donation_id and self.admin_token:
            requests.delete(
                f"{self.base_url}/api/admin/donations/{self.test_donation_id}",
                headers={"Authorization": f"Bearer {self.admin_token}"}
            )
    
    def get_auth_headers(self):
        """Get authorization headers"""
        return {"Authorization": f"Bearer {self.admin_token}"}
    
    # Test 1: Admin login works
    def test_admin_login(self):
        """Test admin login endpoint"""
        response = requests.post(
            f"{self.base_url}/api/admin/login",
            json={"username": "admin", "password": "admin123"}
        )
        assert response.status_code == 200, f"Admin login failed: {response.text}"
        data = response.json()
        assert "access_token" in data
        assert data["token_type"] == "bearer"
        print("✓ Admin login successful")
    
    # Test 2: Submit donation (public endpoint)
    def test_create_donation(self):
        """Test creating a new donation"""
        donation_data = {
            "name": "TEST_Donor_Name",
            "phone": "9876543210",
            "address": "Test Address, City",
            "amount": "10",
            "utr_number": "TEST123456789012"
        }
        
        response = requests.post(
            f"{self.base_url}/api/donations",
            json=donation_data
        )
        
        assert response.status_code == 200, f"Create donation failed: {response.text}"
        data = response.json()
        
        # Verify response structure
        assert "id" in data
        assert data["name"] == donation_data["name"]
        assert data["phone"] == donation_data["phone"]
        assert data["address"] == donation_data["address"]
        assert data["amount"] == donation_data["amount"]
        assert data["utr_number"] == donation_data["utr_number"]
        assert data["status"] == "pending"  # Default status
        
        self.test_donation_id = data["id"]
        print(f"✓ Donation created with ID: {self.test_donation_id}")
        
        return data["id"]
    
    # Test 3: Get all donations (admin only)
    def test_get_admin_donations(self):
        """Test admin get all donations endpoint"""
        assert self.admin_token, "Admin token not available"
        
        response = requests.get(
            f"{self.base_url}/api/admin/donations",
            headers=self.get_auth_headers()
        )
        
        assert response.status_code == 200, f"Get donations failed: {response.text}"
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Admin can view donations. Count: {len(data)}")
    
    # Test 4: Get donations without auth should fail
    def test_get_donations_unauthorized(self):
        """Test that getting donations without auth fails"""
        response = requests.get(f"{self.base_url}/api/admin/donations")
        assert response.status_code in [401, 403], f"Expected 401/403, got {response.status_code}"
        print("✓ Unauthorized access correctly rejected")
    
    # Test 5: Update donation status to accepted
    def test_update_donation_status_accepted(self):
        """Test updating donation status to accepted"""
        # First create a donation
        donation_data = {
            "name": "TEST_Status_Update",
            "phone": "9876543211",
            "address": "Test Address",
            "amount": "10",
            "utr_number": "TEST_UTR_ACCEPT"
        }
        
        create_response = requests.post(
            f"{self.base_url}/api/donations",
            json=donation_data
        )
        assert create_response.status_code == 200
        donation_id = create_response.json()["id"]
        self.test_donation_id = donation_id
        
        # Update status to accepted
        response = requests.put(
            f"{self.base_url}/api/admin/donations/{donation_id}/status",
            json={"status": "accepted"},
            headers=self.get_auth_headers()
        )
        
        assert response.status_code == 200, f"Update status failed: {response.text}"
        print(f"✓ Donation status updated to 'accepted'")
        
        # Verify the status was updated
        get_response = requests.get(
            f"{self.base_url}/api/admin/donations",
            headers=self.get_auth_headers()
        )
        donations = get_response.json()
        updated_donation = next((d for d in donations if d["id"] == donation_id), None)
        assert updated_donation is not None
        assert updated_donation["status"] == "accepted"
        print("✓ Status change verified via GET")
    
    # Test 6: Update donation status to rejected
    def test_update_donation_status_rejected(self):
        """Test updating donation status to rejected"""
        # First create a donation
        donation_data = {
            "name": "TEST_Reject_Donation",
            "phone": "9876543212",
            "address": "Test Address",
            "amount": "10",
            "utr_number": "TEST_UTR_REJECT"
        }
        
        create_response = requests.post(
            f"{self.base_url}/api/donations",
            json=donation_data
        )
        assert create_response.status_code == 200
        donation_id = create_response.json()["id"]
        self.test_donation_id = donation_id
        
        # Update status to rejected
        response = requests.put(
            f"{self.base_url}/api/admin/donations/{donation_id}/status",
            json={"status": "rejected"},
            headers=self.get_auth_headers()
        )
        
        assert response.status_code == 200, f"Update status failed: {response.text}"
        print(f"✓ Donation status updated to 'rejected'")
    
    # Test 7: Invalid status update should fail
    def test_update_donation_invalid_status(self):
        """Test that invalid status update fails"""
        # First create a donation
        donation_data = {
            "name": "TEST_Invalid_Status",
            "phone": "9876543213",
            "address": "Test Address",
            "amount": "10",
            "utr_number": "TEST_UTR_INVALID"
        }
        
        create_response = requests.post(
            f"{self.base_url}/api/donations",
            json=donation_data
        )
        assert create_response.status_code == 200
        donation_id = create_response.json()["id"]
        self.test_donation_id = donation_id
        
        # Try invalid status
        response = requests.put(
            f"{self.base_url}/api/admin/donations/{donation_id}/status",
            json={"status": "invalid_status"},
            headers=self.get_auth_headers()
        )
        
        assert response.status_code == 400, f"Expected 400, got {response.status_code}"
        print("✓ Invalid status correctly rejected")
    
    # Test 8: Delete donation
    def test_delete_donation(self):
        """Test deleting a donation"""
        # First create a donation
        donation_data = {
            "name": "TEST_Delete_Donation",
            "phone": "9876543214",
            "address": "Test Address",
            "amount": "10",
            "utr_number": "TEST_UTR_DELETE"
        }
        
        create_response = requests.post(
            f"{self.base_url}/api/donations",
            json=donation_data
        )
        assert create_response.status_code == 200
        donation_id = create_response.json()["id"]
        
        # Delete the donation
        response = requests.delete(
            f"{self.base_url}/api/admin/donations/{donation_id}",
            headers=self.get_auth_headers()
        )
        
        assert response.status_code == 200, f"Delete failed: {response.text}"
        print(f"✓ Donation deleted successfully")
        
        # Verify deletion
        get_response = requests.get(
            f"{self.base_url}/api/admin/donations",
            headers=self.get_auth_headers()
        )
        donations = get_response.json()
        deleted_donation = next((d for d in donations if d["id"] == donation_id), None)
        assert deleted_donation is None
        print("✓ Deletion verified - donation no longer exists")
        
        # Clear test_donation_id since we already deleted it
        self.test_donation_id = None
    
    # Test 9: Delete non-existent donation should fail
    def test_delete_nonexistent_donation(self):
        """Test deleting a non-existent donation fails"""
        response = requests.delete(
            f"{self.base_url}/api/admin/donations/nonexistent-id-12345",
            headers=self.get_auth_headers()
        )
        
        assert response.status_code == 404, f"Expected 404, got {response.status_code}"
        print("✓ Delete non-existent donation correctly returns 404")


class TestUPISettings:
    """UPI Settings endpoint tests (required for donation flow)"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Setup admin token"""
        self.base_url = BASE_URL
        self.admin_token = None
        
        # Login as admin
        login_response = requests.post(
            f"{self.base_url}/api/admin/login",
            json={"username": "admin", "password": "admin123"}
        )
        if login_response.status_code == 200:
            self.admin_token = login_response.json().get("access_token")
    
    def get_auth_headers(self):
        return {"Authorization": f"Bearer {self.admin_token}"}
    
    # Test 10: Get UPI settings (public)
    def test_get_upi_settings(self):
        """Test getting UPI settings"""
        response = requests.get(f"{self.base_url}/api/upi-settings")
        assert response.status_code == 200, f"Get UPI settings failed: {response.text}"
        data = response.json()
        assert "merchant_name" in data
        print(f"✓ UPI settings retrieved. QR configured: {'qr_code_image' in data and bool(data.get('qr_code_image'))}")
    
    # Test 11: Update UPI settings (admin only)
    def test_update_upi_settings(self):
        """Test updating UPI settings"""
        assert self.admin_token, "Admin token not available"
        
        # Get current settings first
        get_response = requests.get(f"{self.base_url}/api/upi-settings")
        current_settings = get_response.json()
        
        # Update with test data
        update_data = {
            "upi_id": "test@upi",
            "merchant_name": "Test Masjid",
            "qr_code_image": current_settings.get("qr_code_image", "data:image/png;base64,TEST")
        }
        
        response = requests.post(
            f"{self.base_url}/api/upi-settings",
            json=update_data,
            headers=self.get_auth_headers()
        )
        
        assert response.status_code == 200, f"Update UPI settings failed: {response.text}"
        print("✓ UPI settings updated successfully")


# Cleanup function to remove test data
def cleanup_test_donations():
    """Remove all TEST_ prefixed donations"""
    login_response = requests.post(
        f"{BASE_URL}/api/admin/login",
        json={"username": "admin", "password": "admin123"}
    )
    if login_response.status_code != 200:
        return
    
    token = login_response.json().get("access_token")
    headers = {"Authorization": f"Bearer {token}"}
    
    # Get all donations
    response = requests.get(f"{BASE_URL}/api/admin/donations", headers=headers)
    if response.status_code == 200:
        donations = response.json()
        for donation in donations:
            if donation.get("name", "").startswith("TEST_"):
                requests.delete(
                    f"{BASE_URL}/api/admin/donations/{donation['id']}",
                    headers=headers
                )
                print(f"Cleaned up test donation: {donation['name']}")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
