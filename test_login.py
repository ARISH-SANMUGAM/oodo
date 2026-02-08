"""
Selenium test to verify login functionality
"""
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.chrome.options import Options
import time

def test_login_page():
    # Setup Chrome options
    chrome_options = Options()
    # chrome_options.add_argument('--headless')  # Uncomment for headless mode
    chrome_options.add_argument('--no-sandbox')
    chrome_options.add_argument('--disable-dev-shm-usage')
    
    # Initialize the driver
    driver = webdriver.Chrome(options=chrome_options)
    
    try:
        print("🔍 Starting login page test...")
        
        # Navigate to login page
        login_url = "http://localhost:3000/login"
        print(f"📍 Navigating to: {login_url}")
        driver.get(login_url)
        
        # Wait for page to load
        time.sleep(2)
        print(f"✅ Page loaded. Title: {driver.title}")
        
        # Check if login page elements exist
        try:
            email_input = WebDriverWait(driver, 10).until(
                EC.presence_of_element_located((By.ID, "email"))
            )
            print("✅ Email input found")
            
            password_input = driver.find_element(By.ID, "password")
            print("✅ Password input found")
            
            login_button = driver.find_element(By.XPATH, "//button[@type='submit']")
            print("✅ Login button found")
            
        except Exception as e:
            print(f"❌ Error finding login elements: {e}")
            driver.save_screenshot("login_page_error.png")
            return False
        
        # Test login with admin credentials
        print("\n🔐 Testing login with admin credentials...")
        print("   Email: admin@example.com")
        print("   Password: Admin@123")
        
        email_input.clear()
        email_input.send_keys("admin@example.com")
        
        password_input.clear()
        password_input.send_keys("Admin@123")
        
        print("✅ Credentials entered")
        
        # Click login button
        login_button.click()
        print("✅ Login button clicked")
        
        # Wait a bit for the response
        time.sleep(3)
        
        # Check for error messages
        try:
            error_div = driver.find_element(By.CLASS_NAME, "text-red-500")
            error_message = error_div.text
            print(f"\n❌ Login failed with error: {error_message}")
            
            # Take screenshot
            driver.save_screenshot("login_error.png")
            print("📸 Screenshot saved as login_error.png")
            
        except:
            # No error message found - might have succeeded
            current_url = driver.current_url
            print(f"\n✅ No error message found")
            print(f"📍 Current URL: {current_url}")
            
            if "/dashboard" in current_url:
                print("✅ Login successful! Redirected to dashboard")
            elif current_url == login_url:
                print("⚠️  Still on login page - no error but no redirect")
            
        # Check browser console for any errors
        print("\n📋 Browser Console Logs:")
        for log in driver.get_log('browser'):
            print(f"   {log['level']}: {log['message']}")
        
        # Wait a bit before closing
        time.sleep(2)
        
        return True
        
    except Exception as e:
        print(f"\n❌ Test failed with error: {e}")
        driver.save_screenshot("test_error.png")
        return False
        
    finally:
        # Close the browser
        driver.quit()
        print("\n✅ Test completed")

if __name__ == "__main__":
    test_login_page()
