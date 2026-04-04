"""
Gallery API Tests for Masjid Website
Tests: GET /api/gallery, POST /api/gallery (auth), DELETE /api/gallery/{id} (auth)
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

class TestGalleryAPI:
    """Gallery endpoint tests"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Setup test fixtures"""
        self.session = requests.Session()
        self.session.headers.update({"Content-Type": "application/json"})
        self.auth_token = None
        self.created_image_ids = []
    
    def get_auth_token(self):
        """Get authentication token"""
        if self.auth_token:
            return self.auth_token
        response = self.session.post(f"{BASE_URL}/api/admin/login", json={
            "username": "admin",
            "password": "admin123"
        })
        if response.status_code == 200:
            self.auth_token = response.json().get("access_token")
            return self.auth_token
        return None
    
    def get_auth_headers(self):
        """Get headers with auth token"""
        token = self.get_auth_token()
        if token:
            return {"Authorization": f"Bearer {token}"}
        return {}
    
    # ============ GET /api/gallery Tests ============
    
    def test_get_gallery_returns_200(self):
        """GET /api/gallery should return 200 status"""
        response = self.session.get(f"{BASE_URL}/api/gallery")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        print("✓ GET /api/gallery returns 200")
    
    def test_get_gallery_returns_list(self):
        """GET /api/gallery should return a list"""
        response = self.session.get(f"{BASE_URL}/api/gallery")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list), f"Expected list, got {type(data)}"
        print(f"✓ GET /api/gallery returns list with {len(data)} images")
    
    def test_get_gallery_image_structure(self):
        """GET /api/gallery images should have correct structure"""
        response = self.session.get(f"{BASE_URL}/api/gallery")
        assert response.status_code == 200
        data = response.json()
        
        if len(data) > 0:
            image = data[0]
            assert "id" in image, "Image should have 'id' field"
            assert "image_url" in image, "Image should have 'image_url' field"
            assert "uploaded_at" in image, "Image should have 'uploaded_at' field"
            print(f"✓ Gallery image has correct structure: id={image['id'][:8]}...")
        else:
            print("⚠ No images in gallery to verify structure")
    
    # ============ POST /api/gallery Tests (Auth Required) ============
    
    def test_post_gallery_without_auth_returns_401_or_403(self):
        """POST /api/gallery without auth should return 401/403"""
        response = self.session.post(f"{BASE_URL}/api/gallery", json={
            "image_url": "https://example.com/test.jpg",
            "title": "Test Image"
        })
        assert response.status_code in [401, 403], f"Expected 401/403, got {response.status_code}"
        print("✓ POST /api/gallery without auth returns 401/403")
    
    def test_post_gallery_with_auth_creates_image(self):
        """POST /api/gallery with auth should create image"""
        headers = self.get_auth_headers()
        if not headers:
            pytest.skip("Could not get auth token")
        
        test_image = {
            "image_url": "https://images.unsplash.com/photo-1519817650390-64a93db51149?w=400",
            "title": "TEST_Gallery_Image",
            "description": "Test description for gallery"
        }
        
        response = self.session.post(
            f"{BASE_URL}/api/gallery", 
            json=test_image,
            headers=headers
        )
        
        assert response.status_code in [200, 201], f"Expected 200/201, got {response.status_code}"
        
        data = response.json()
        assert "id" in data, "Response should have 'id'"
        assert data["image_url"] == test_image["image_url"], "image_url should match"
        assert data["title"] == test_image["title"], "title should match"
        
        # Store for cleanup
        self.created_image_ids.append(data["id"])
        print(f"✓ POST /api/gallery created image with id={data['id'][:8]}...")
        
        # Verify persistence with GET
        get_response = self.session.get(f"{BASE_URL}/api/gallery")
        assert get_response.status_code == 200
        images = get_response.json()
        image_ids = [img["id"] for img in images]
        assert data["id"] in image_ids, "Created image should be in gallery list"
        print("✓ Created image verified in gallery list")
    
    def test_post_gallery_with_minimal_data(self):
        """POST /api/gallery with only image_url should work"""
        headers = self.get_auth_headers()
        if not headers:
            pytest.skip("Could not get auth token")
        
        test_image = {
            "image_url": "https://images.unsplash.com/photo-1542816417-0983c9c9ad53?w=400"
        }
        
        response = self.session.post(
            f"{BASE_URL}/api/gallery", 
            json=test_image,
            headers=headers
        )
        
        assert response.status_code in [200, 201], f"Expected 200/201, got {response.status_code}"
        data = response.json()
        self.created_image_ids.append(data["id"])
        print(f"✓ POST /api/gallery with minimal data works, id={data['id'][:8]}...")
    
    # ============ DELETE /api/gallery/{id} Tests (Auth Required) ============
    
    def test_delete_gallery_without_auth_returns_401_or_403(self):
        """DELETE /api/gallery/{id} without auth should return 401/403"""
        response = self.session.delete(f"{BASE_URL}/api/gallery/fake-id-123")
        assert response.status_code in [401, 403], f"Expected 401/403, got {response.status_code}"
        print("✓ DELETE /api/gallery without auth returns 401/403")
    
    def test_delete_gallery_nonexistent_returns_404(self):
        """DELETE /api/gallery/{id} for nonexistent image should return 404"""
        headers = self.get_auth_headers()
        if not headers:
            pytest.skip("Could not get auth token")
        
        response = self.session.delete(
            f"{BASE_URL}/api/gallery/nonexistent-id-12345",
            headers=headers
        )
        assert response.status_code == 404, f"Expected 404, got {response.status_code}"
        print("✓ DELETE /api/gallery for nonexistent image returns 404")
    
    def test_delete_gallery_with_auth_deletes_image(self):
        """DELETE /api/gallery/{id} with auth should delete image"""
        headers = self.get_auth_headers()
        if not headers:
            pytest.skip("Could not get auth token")
        
        # First create an image to delete
        test_image = {
            "image_url": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400",
            "title": "TEST_To_Delete"
        }
        
        create_response = self.session.post(
            f"{BASE_URL}/api/gallery", 
            json=test_image,
            headers=headers
        )
        assert create_response.status_code in [200, 201]
        image_id = create_response.json()["id"]
        print(f"✓ Created test image for deletion: {image_id[:8]}...")
        
        # Delete the image
        delete_response = self.session.delete(
            f"{BASE_URL}/api/gallery/{image_id}",
            headers=headers
        )
        assert delete_response.status_code in [200, 204], f"Expected 200/204, got {delete_response.status_code}"
        print(f"✓ DELETE /api/gallery/{image_id[:8]}... returned {delete_response.status_code}")
        
        # Verify deletion with GET
        get_response = self.session.get(f"{BASE_URL}/api/gallery")
        assert get_response.status_code == 200
        images = get_response.json()
        image_ids = [img["id"] for img in images]
        assert image_id not in image_ids, "Deleted image should not be in gallery list"
        print("✓ Deleted image verified not in gallery list")


class TestAdminAuth:
    """Admin authentication tests"""
    
    def test_admin_login_success(self):
        """Admin login with correct credentials should return token"""
        response = requests.post(f"{BASE_URL}/api/admin/login", json={
            "username": "admin",
            "password": "admin123"
        })
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert "access_token" in data, "Response should have access_token"
        assert "token_type" in data, "Response should have token_type"
        print("✓ Admin login successful")
    
    def test_admin_login_invalid_credentials(self):
        """Admin login with wrong credentials should return 401"""
        response = requests.post(f"{BASE_URL}/api/admin/login", json={
            "username": "admin",
            "password": "wrongpassword"
        })
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        print("✓ Admin login with wrong password returns 401")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
