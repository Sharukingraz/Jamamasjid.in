"""
Test Fatwa Questions API endpoints
- POST /api/fatwa-questions (public)
- GET /api/admin/fatwa-questions (admin)
- PUT /api/admin/fatwa-questions/{id} (admin)
- DELETE /api/admin/fatwa-questions/{id} (admin)
"""
import pytest
import requests
import os
import uuid

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# Test data prefix for cleanup
TEST_PREFIX = "TEST_FATWA_"

class TestFatwaPublicAPI:
    """Test public fatwa question submission"""
    
    def test_submit_fatwa_question_all_fields(self):
        """Test submitting a fatwa question with all fields"""
        payload = {
            "name": f"{TEST_PREFIX}User1",
            "email": "testuser@example.com",
            "question": "What is the ruling on fasting during travel?",
            "category": "fasting"
        }
        response = requests.post(f"{BASE_URL}/api/fatwa-questions", json=payload)
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert "id" in data
        assert data["message"] == "Question submitted successfully"
        
        # Store ID for cleanup
        TestFatwaPublicAPI.created_question_id = data["id"]
        print(f"✓ Fatwa question submitted successfully with ID: {data['id']}")
    
    def test_submit_fatwa_question_minimal_fields(self):
        """Test submitting a fatwa question with only required fields"""
        payload = {
            "name": f"{TEST_PREFIX}User2",
            "question": "Is it permissible to pray in a moving vehicle?"
        }
        response = requests.post(f"{BASE_URL}/api/fatwa-questions", json=payload)
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert "id" in data
        print(f"✓ Fatwa question with minimal fields submitted: {data['id']}")
    
    def test_submit_fatwa_question_all_categories(self):
        """Test submitting questions with all category types"""
        categories = ["prayer", "fasting", "marriage", "business", "purification", "other"]
        
        for category in categories:
            payload = {
                "name": f"{TEST_PREFIX}CategoryTest",
                "question": f"Test question for {category} category",
                "category": category
            }
            response = requests.post(f"{BASE_URL}/api/fatwa-questions", json=payload)
            
            assert response.status_code == 200, f"Failed for category {category}: {response.text}"
            print(f"✓ Category '{category}' accepted")


class TestFatwaAdminAPI:
    """Test admin fatwa question management"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Get admin token before each test"""
        login_response = requests.post(f"{BASE_URL}/api/admin/login", json={
            "username": "admin",
            "password": "admin123"
        })
        
        if login_response.status_code != 200:
            pytest.skip("Admin login failed - skipping admin tests")
        
        self.token = login_response.json()["access_token"]
        self.headers = {"Authorization": f"Bearer {self.token}"}
    
    def test_get_all_fatwa_questions(self):
        """Test getting all fatwa questions as admin"""
        response = requests.get(f"{BASE_URL}/api/admin/fatwa-questions", headers=self.headers)
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Retrieved {len(data)} fatwa questions")
        
        # Verify question structure
        if len(data) > 0:
            question = data[0]
            assert "id" in question
            assert "name" in question
            assert "question" in question
            assert "status" in question
            assert "category" in question
            print(f"✓ Question structure verified: id, name, question, status, category present")
    
    def test_get_fatwa_questions_unauthorized(self):
        """Test that unauthorized access is rejected"""
        response = requests.get(f"{BASE_URL}/api/admin/fatwa-questions")
        
        assert response.status_code in [401, 403], f"Expected 401/403, got {response.status_code}"
        print("✓ Unauthorized access correctly rejected")
    
    def test_reply_to_fatwa_question(self):
        """Test replying to a fatwa question (mark as answered)"""
        # First create a test question
        create_payload = {
            "name": f"{TEST_PREFIX}ReplyTest",
            "question": "Test question for reply",
            "category": "prayer"
        }
        create_response = requests.post(f"{BASE_URL}/api/fatwa-questions", json=create_payload)
        assert create_response.status_code == 200
        question_id = create_response.json()["id"]
        
        # Reply to the question
        reply_payload = {
            "status": "answered",
            "answer": "This is the answer to your question about prayer."
        }
        reply_response = requests.put(
            f"{BASE_URL}/api/admin/fatwa-questions/{question_id}",
            json=reply_payload,
            headers=self.headers
        )
        
        assert reply_response.status_code == 200, f"Expected 200, got {reply_response.status_code}: {reply_response.text}"
        print(f"✓ Successfully replied to fatwa question {question_id}")
        
        # Verify the update by fetching all questions
        get_response = requests.get(f"{BASE_URL}/api/admin/fatwa-questions", headers=self.headers)
        questions = get_response.json()
        updated_question = next((q for q in questions if q["id"] == question_id), None)
        
        assert updated_question is not None, "Question not found after update"
        assert updated_question["status"] == "answered", f"Expected status 'answered', got '{updated_question['status']}'"
        assert updated_question["answer"] == reply_payload["answer"], "Answer not saved correctly"
        print("✓ Question status and answer verified in database")
    
    def test_mark_answered_as_pending(self):
        """Test marking an answered question back to pending"""
        # First create and answer a question
        create_payload = {
            "name": f"{TEST_PREFIX}PendingTest",
            "question": "Test question for pending status",
            "category": "fasting"
        }
        create_response = requests.post(f"{BASE_URL}/api/fatwa-questions", json=create_payload)
        question_id = create_response.json()["id"]
        
        # Answer it first
        answer_payload = {"status": "answered", "answer": "Initial answer"}
        requests.put(f"{BASE_URL}/api/admin/fatwa-questions/{question_id}", json=answer_payload, headers=self.headers)
        
        # Now mark as pending
        pending_payload = {"status": "pending", "answer": "Initial answer"}
        pending_response = requests.put(
            f"{BASE_URL}/api/admin/fatwa-questions/{question_id}",
            json=pending_payload,
            headers=self.headers
        )
        
        assert pending_response.status_code == 200, f"Expected 200, got {pending_response.status_code}"
        print(f"✓ Successfully marked question {question_id} as pending")
        
        # Verify
        get_response = requests.get(f"{BASE_URL}/api/admin/fatwa-questions", headers=self.headers)
        questions = get_response.json()
        updated_question = next((q for q in questions if q["id"] == question_id), None)
        
        assert updated_question["status"] == "pending", f"Expected 'pending', got '{updated_question['status']}'"
        print("✓ Status change to pending verified")
    
    def test_delete_fatwa_question(self):
        """Test deleting a fatwa question"""
        # Create a question to delete
        create_payload = {
            "name": f"{TEST_PREFIX}DeleteTest",
            "question": "Test question for deletion",
            "category": "other"
        }
        create_response = requests.post(f"{BASE_URL}/api/fatwa-questions", json=create_payload)
        question_id = create_response.json()["id"]
        
        # Delete the question
        delete_response = requests.delete(
            f"{BASE_URL}/api/admin/fatwa-questions/{question_id}",
            headers=self.headers
        )
        
        assert delete_response.status_code == 200, f"Expected 200, got {delete_response.status_code}: {delete_response.text}"
        print(f"✓ Successfully deleted fatwa question {question_id}")
        
        # Verify deletion
        get_response = requests.get(f"{BASE_URL}/api/admin/fatwa-questions", headers=self.headers)
        questions = get_response.json()
        deleted_question = next((q for q in questions if q["id"] == question_id), None)
        
        assert deleted_question is None, "Question still exists after deletion"
        print("✓ Deletion verified - question no longer in database")
    
    def test_delete_nonexistent_question(self):
        """Test deleting a question that doesn't exist"""
        fake_id = str(uuid.uuid4())
        response = requests.delete(
            f"{BASE_URL}/api/admin/fatwa-questions/{fake_id}",
            headers=self.headers
        )
        
        assert response.status_code == 404, f"Expected 404, got {response.status_code}"
        print("✓ Correctly returned 404 for non-existent question")
    
    def test_invalid_status_update(self):
        """Test that invalid status values are rejected"""
        # Create a question
        create_payload = {
            "name": f"{TEST_PREFIX}InvalidStatus",
            "question": "Test question for invalid status",
            "category": "prayer"
        }
        create_response = requests.post(f"{BASE_URL}/api/fatwa-questions", json=create_payload)
        question_id = create_response.json()["id"]
        
        # Try invalid status
        invalid_payload = {"status": "invalid_status", "answer": ""}
        response = requests.put(
            f"{BASE_URL}/api/admin/fatwa-questions/{question_id}",
            json=invalid_payload,
            headers=self.headers
        )
        
        assert response.status_code == 400, f"Expected 400, got {response.status_code}"
        print("✓ Invalid status correctly rejected with 400")


class TestCleanup:
    """Cleanup test data"""
    
    def test_cleanup_test_data(self):
        """Clean up all test-created fatwa questions"""
        # Login
        login_response = requests.post(f"{BASE_URL}/api/admin/login", json={
            "username": "admin",
            "password": "admin123"
        })
        
        if login_response.status_code != 200:
            pytest.skip("Admin login failed - skipping cleanup")
        
        token = login_response.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        
        # Get all questions
        response = requests.get(f"{BASE_URL}/api/admin/fatwa-questions", headers=headers)
        questions = response.json()
        
        # Delete test questions
        deleted_count = 0
        for q in questions:
            if q["name"].startswith(TEST_PREFIX):
                delete_response = requests.delete(
                    f"{BASE_URL}/api/admin/fatwa-questions/{q['id']}",
                    headers=headers
                )
                if delete_response.status_code == 200:
                    deleted_count += 1
        
        print(f"✓ Cleaned up {deleted_count} test fatwa questions")


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
