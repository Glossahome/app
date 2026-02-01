#!/usr/bin/env python3
"""
Comprehensive Backend API Testing for Petrino Order POS System
Tests all endpoints including authentication, tables, categories, products, orders, etc.
"""

import requests
import sys
import json
from datetime import datetime
from typing import Dict, Any, Optional

class PetrinoAPITester:
    def __init__(self, base_url="https://resto-wireless.preview.emergentagent.com"):
        self.base_url = base_url
        self.waiter = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []
        self.created_resources = {
            'categories': [],
            'modifiers': [],
            'products': [],
            'waiters': [],
            'orders': []
        }

    def log_test(self, name: str, success: bool, details: str = "", response_data: Any = None):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {details}")
        
        self.test_results.append({
            'name': name,
            'success': success,
            'details': details,
            'response_data': response_data
        })

    def make_request(self, method: str, endpoint: str, data: Dict = None, expected_status: int = 200) -> tuple:
        """Make HTTP request and return success status and response data"""
        url = f"{self.base_url}/api/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=10)
            elif method == 'PATCH':
                response = requests.patch(url, json=data, headers=headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=10)
            else:
                return False, f"Unsupported method: {method}"

            success = response.status_code == expected_status
            try:
                response_data = response.json()
            except:
                response_data = response.text

            return success, response_data

        except requests.exceptions.RequestException as e:
            return False, f"Request failed: {str(e)}"

    def test_initialization(self):
        """Test database initialization"""
        print("\n🔧 Testing Database Initialization...")
        success, data = self.make_request('POST', 'init', expected_status=200)
        self.log_test("Database Initialization", success, 
                     "" if success else str(data), data)
        return success

    def test_authentication(self):
        """Test login with default PIN 1234"""
        print("\n🔐 Testing Authentication...")
        
        # Test login with correct PIN
        login_data = {"pin_code": "1234"}
        success, data = self.make_request('POST', 'auth/login', login_data, 200)
        
        if success and isinstance(data, dict) and 'id' in data:
            self.waiter = data
            self.log_test("Login with PIN 1234", True, f"Logged in as: {data.get('name', 'Unknown')}", data)
        else:
            self.log_test("Login with PIN 1234", False, f"Login failed: {data}", data)
            return False

        # Test login with wrong PIN
        wrong_login = {"pin_code": "9999"}
        success, data = self.make_request('POST', 'auth/login', wrong_login, 401)
        self.log_test("Login with wrong PIN (should fail)", success, 
                     "Correctly rejected wrong PIN" if success else f"Unexpected response: {data}")

        return True

    def test_tables(self):
        """Test table management"""
        print("\n🪑 Testing Tables...")
        
        # Get all tables
        success, data = self.make_request('GET', 'tables', expected_status=200)
        if success and isinstance(data, list):
            table_count = len(data)
            self.log_test(f"Get Tables (found {table_count})", True, f"Tables loaded successfully")
            
            # Verify we have 25 tables
            if table_count == 25:
                self.log_test("Verify 25 tables exist", True)
            else:
                self.log_test("Verify 25 tables exist", False, f"Expected 25, found {table_count}")
            
            # Test table update if we have tables
            if data:
                table_id = data[0]['id']
                update_data = {"status": "occupied"}
                success, updated_table = self.make_request('PUT', f'tables/{table_id}', update_data, 200)
                self.log_test("Update table status", success, 
                             f"Updated table {data[0]['number']}" if success else str(updated_table))
        else:
            self.log_test("Get Tables", False, f"Failed to get tables: {data}")

    def test_categories(self):
        """Test category management"""
        print("\n📂 Testing Categories...")
        
        # Get existing categories
        success, data = self.make_request('GET', 'categories', expected_status=200)
        self.log_test("Get Categories", success, f"Found {len(data) if success else 0} categories")
        
        # Create new category
        new_category = {
            "name_el": "Τεστ Κατηγορία",
            "icon": "Coffee",
            "department": "kitchen",
            "order": 99
        }
        success, created_cat = self.make_request('POST', 'categories', new_category, 200)
        if success and isinstance(created_cat, dict) and 'id' in created_cat:
            self.created_resources['categories'].append(created_cat['id'])
            self.log_test("Create Category", True, f"Created category: {created_cat['name_el']}")
            
            # Update category
            update_data = {"name_el": "Ενημερωμένη Κατηγορία", "icon": "Wine", "department": "bar", "order": 100}
            success, updated_cat = self.make_request('PUT', f"categories/{created_cat['id']}", update_data, 200)
            self.log_test("Update Category", success, 
                         f"Updated to: {updated_cat.get('name_el', 'Unknown')}" if success else str(updated_cat))
        else:
            self.log_test("Create Category", False, f"Failed: {created_cat}")

    def test_modifiers(self):
        """Test modifier management"""
        print("\n🔧 Testing Modifiers...")
        
        # Get existing modifiers
        success, data = self.make_request('GET', 'modifiers', expected_status=200)
        self.log_test("Get Modifiers", success, f"Found {len(data) if success else 0} modifiers")
        
        # Create new modifier
        new_modifier = {
            "name_el": "Μέγεθος",
            "type": "radio",
            "options": [
                {"name_el": "Μικρό", "price": 0.0},
                {"name_el": "Μεσαίο", "price": 1.0},
                {"name_el": "Μεγάλο", "price": 2.0}
            ]
        }
        success, created_mod = self.make_request('POST', 'modifiers', new_modifier, 200)
        if success and isinstance(created_mod, dict) and 'id' in created_mod:
            self.created_resources['modifiers'].append(created_mod['id'])
            self.log_test("Create Modifier", True, f"Created modifier: {created_mod['name_el']}")
        else:
            self.log_test("Create Modifier", False, f"Failed: {created_mod}")

    def test_products(self):
        """Test product management"""
        print("\n🍽️ Testing Products...")
        
        # Get existing products
        success, data = self.make_request('GET', 'products', expected_status=200)
        self.log_test("Get Products", success, f"Found {len(data) if success else 0} products")
        
        # Get categories for product creation
        success, categories = self.make_request('GET', 'categories', expected_status=200)
        if success and categories:
            category_id = categories[0]['id']
            
            # Create new product
            new_product = {
                "name_el": "Τεστ Προϊόν",
                "description_el": "Περιγραφή τεστ προϊόντος",
                "price": 5.50,
                "category_id": category_id,
                "image_url": "",
                "department": "kitchen",
                "modifier_ids": []
            }
            success, created_prod = self.make_request('POST', 'products', new_product, 200)
            if success and isinstance(created_prod, dict) and 'id' in created_prod:
                self.created_resources['products'].append(created_prod['id'])
                self.log_test("Create Product", True, f"Created product: {created_prod['name_el']}")
            else:
                self.log_test("Create Product", False, f"Failed: {created_prod}")
        else:
            self.log_test("Create Product", False, "No categories available for product creation")

    def test_waiters(self):
        """Test waiter management"""
        print("\n👥 Testing Waiters...")
        
        # Get existing waiters
        success, data = self.make_request('GET', 'waiters', expected_status=200)
        self.log_test("Get Waiters", success, f"Found {len(data) if success else 0} waiters")
        
        # Create new waiter
        new_waiter = {
            "name": "Τεστ Σερβιτόρος",
            "pin_code": "5678"
        }
        success, created_waiter = self.make_request('POST', 'waiters', new_waiter, 200)
        if success and isinstance(created_waiter, dict) and 'id' in created_waiter:
            self.created_resources['waiters'].append(created_waiter['id'])
            self.log_test("Create Waiter", True, f"Created waiter: {created_waiter['name']}")
        else:
            self.log_test("Create Waiter", False, f"Failed: {created_waiter}")

    def test_orders(self):
        """Test order management"""
        print("\n📋 Testing Orders...")
        
        # Get existing orders
        success, data = self.make_request('GET', 'orders', expected_status=200)
        self.log_test("Get Orders", success, f"Found {len(data) if success else 0} orders")
        
        # Get tables and products for order creation
        success_tables, tables = self.make_request('GET', 'tables', expected_status=200)
        success_products, products = self.make_request('GET', 'products', expected_status=200)
        
        if success_tables and success_products and tables and products and self.waiter:
            table_id = tables[0]['id']
            product = products[0] if products else None
            
            if product:
                # Create new order
                new_order = {
                    "table_id": table_id,
                    "waiter_id": self.waiter['id'],
                    "items": [
                        {
                            "product_id": product['id'],
                            "product_name": product['name_el'],
                            "quantity": 2,
                            "price": product['price'],
                            "modifiers": [],
                            "notes": "Τεστ σημείωση",
                            "department": product['department']
                        }
                    ],
                    "notes": "Τεστ παραγγελία"
                }
                success, created_order = self.make_request('POST', 'orders', new_order, 200)
                if success and isinstance(created_order, dict) and 'id' in created_order:
                    self.created_resources['orders'].append(created_order['id'])
                    self.log_test("Create Order", True, f"Created order for table {created_order.get('table_number', 'Unknown')}")
                    
                    # Test order status update
                    status_update = {"status": "cooking"}
                    success, updated_order = self.make_request('PATCH', f"orders/{created_order['id']}", status_update, 200)
                    self.log_test("Update Order Status", success, 
                                 f"Status updated to: {updated_order.get('status', 'Unknown')}" if success else str(updated_order))
                else:
                    self.log_test("Create Order", False, f"Failed: {created_order}")
            else:
                self.log_test("Create Order", False, "No products available for order creation")
        else:
            self.log_test("Create Order", False, "Missing prerequisites (tables, products, or waiter)")

    def test_kitchen_bar_orders(self):
        """Test kitchen and bar order filtering"""
        print("\n🍳🍷 Testing Kitchen/Bar Order Filtering...")
        
        # Test kitchen orders
        success, kitchen_orders = self.make_request('GET', 'orders?department=kitchen', expected_status=200)
        self.log_test("Get Kitchen Orders", success, 
                     f"Found {len(kitchen_orders) if success else 0} kitchen orders")
        
        # Test bar orders
        success, bar_orders = self.make_request('GET', 'orders?department=bar', expected_status=200)
        self.log_test("Get Bar Orders", success, 
                     f"Found {len(bar_orders) if success else 0} bar orders")

    def test_settings(self):
        """Test settings management"""
        print("\n⚙️ Testing Settings...")
        
        # Get settings
        success, data = self.make_request('GET', 'settings', expected_status=200)
        self.log_test("Get Settings", success, 
                     f"Restaurant: {data.get('restaurant_name', 'Unknown')}" if success else str(data))
        
        # Update settings
        if success:
            update_settings = {
                "restaurant_name": "Petrino Order Test",
                "printer_ip": "192.168.1.100",
                "printer_port": 9100,
                "auto_print": True
            }
            success, updated_settings = self.make_request('PUT', 'settings', update_settings, 200)
            self.log_test("Update Settings", success, 
                         f"Updated restaurant name to: {updated_settings.get('restaurant_name', 'Unknown')}" if success else str(updated_settings))

    def test_print_functionality(self):
        """Test print functionality"""
        print("\n🖨️ Testing Print Functionality...")
        
        if self.created_resources['orders']:
            order_id = self.created_resources['orders'][0]
            print_request = {"order_id": order_id}
            success, print_response = self.make_request('POST', 'print', print_request, 200)
            self.log_test("Print Order", success, 
                         "Print command generated successfully" if success else str(print_response))
        else:
            self.log_test("Print Order", False, "No orders available for printing")

    def cleanup_test_data(self):
        """Clean up created test data"""
        print("\n🧹 Cleaning up test data...")
        
        # Delete created orders (they should be completed first)
        for order_id in self.created_resources['orders']:
            status_update = {"status": "completed"}
            self.make_request('PATCH', f"orders/{order_id}", status_update, 200)
        
        # Delete created products
        for product_id in self.created_resources['products']:
            success, _ = self.make_request('DELETE', f'products/{product_id}', expected_status=200)
            if success:
                print(f"  ✅ Deleted product {product_id}")
        
        # Delete created modifiers
        for modifier_id in self.created_resources['modifiers']:
            success, _ = self.make_request('DELETE', f'modifiers/{modifier_id}', expected_status=200)
            if success:
                print(f"  ✅ Deleted modifier {modifier_id}")
        
        # Delete created categories
        for category_id in self.created_resources['categories']:
            success, _ = self.make_request('DELETE', f'categories/{category_id}', expected_status=200)
            if success:
                print(f"  ✅ Deleted category {category_id}")
        
        # Delete created waiters
        for waiter_id in self.created_resources['waiters']:
            success, _ = self.make_request('DELETE', f'waiters/{waiter_id}', expected_status=200)
            if success:
                print(f"  ✅ Deleted waiter {waiter_id}")

    def run_all_tests(self):
        """Run all tests in sequence"""
        print("🚀 Starting Petrino Order POS Backend API Tests")
        print(f"📡 Testing against: {self.base_url}")
        print("=" * 60)
        
        # Initialize database first
        if not self.test_initialization():
            print("❌ Database initialization failed. Stopping tests.")
            return False
        
        # Test authentication
        if not self.test_authentication():
            print("❌ Authentication failed. Stopping tests.")
            return False
        
        # Run all other tests
        self.test_tables()
        self.test_categories()
        self.test_modifiers()
        self.test_products()
        self.test_waiters()
        self.test_orders()
        self.test_kitchen_bar_orders()
        self.test_settings()
        self.test_print_functionality()
        
        # Cleanup
        self.cleanup_test_data()
        
        # Print summary
        print("\n" + "=" * 60)
        print(f"📊 Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        print(f"📈 Success Rate: {success_rate:.1f}%")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return True
        else:
            print("⚠️ Some tests failed. Check the details above.")
            return False

def main():
    """Main function"""
    tester = PetrinoAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())