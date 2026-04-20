import json
import time
import re

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.chrome.service import Service
from webdriver_manager.chrome import ChromeDriverManager
from selenium.webdriver.chrome.options import Options

# ----------------------------
# Browser Setup
# ----------------------------
options = Options()
# options.add_argument("--headless=new")
options.add_argument("--start-maximized")

driver = webdriver.Chrome(
    service=Service(ChromeDriverManager().install()),
    options=options
)

# ----------------------------
# Open Croma LED TV Page
# ----------------------------
url = "https://www.croma.com/televisions-accessories/televisions/led-tvs/c/997"
driver.get(url)

time.sleep(5)

# Scroll to load products
for _ in range(5):
    driver.execute_script("window.scrollTo(0, document.body.scrollHeight);")
    time.sleep(2)

# ----------------------------
# Get Product Cards
# ----------------------------
cards = driver.find_elements(By.CSS_SELECTOR, '[data-testid="product-plp-card"]')

if not cards:
    cards = driver.find_elements(By.CSS_SELECTOR, 'li.product-item')

if not cards:
    cards = driver.find_elements(By.CSS_SELECTOR, 'div.product-item')

print("Found cards:", len(cards))

# ----------------------------
# Extract Product Data
# ----------------------------
products = []
rank = 1

for card in cards:
    try:
        text = card.text.strip()
        if not text:
            continue

        # Product Name
        name = card.find_element(By.TAG_NAME, "h3").text.strip()

        # Brand
        brand = name.split()[0]

        # Price
        price_match = re.search(r'₹\s?([\d,]+)', text)
        price = int(price_match.group(1).replace(",", "")) if price_match else 0

        # Rating
        rating_match = re.search(r'(\d\.\d)', text)
        rating = float(rating_match.group(1)) if rating_match else 0

        # Screen Size (43 inch, 55 inch etc.)
        size_match = re.search(r'(\d{2,3})\s*(inch|")', name.lower())
        screen_size = int(size_match.group(1)) if size_match else 0

        # Discount
        discount_match = re.search(r'(\d+)%\s*off', text.lower())
        discount = int(discount_match.group(1)) if discount_match else 0

        # Image URL
        image = ""
        try:
            img = card.find_element(By.TAG_NAME, "img")
            image = img.get_attribute("src")
        except:
            pass

        products.append({
            "rank": rank,
            "name": name,
            "brand": brand,
            "price": price,
            "rating": rating,
            "screen_size": screen_size,
            "discount": discount,
            "image": image,
            "description": "LED TV available on Croma"
        })

        rank += 1

    except:
        pass

# ----------------------------
# Save JSON
# ----------------------------
with open("tv_data.json", "w", encoding="utf-8") as f:
    json.dump(products, f, indent=2, ensure_ascii=False)

print("Saved", len(products), "products")

driver.quit()