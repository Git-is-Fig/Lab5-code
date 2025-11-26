// Глобальна змінна для магазину
let shop;

// Клас Product - представляє товар
class Product {
    constructor(id, name, category, brand, price, rating, reviews, image, description, specs, inStock) {
        this.id = id;
        this.name = name;
        this.category = category;
        this.brand = brand;
        this.price = price;
        this.rating = rating;
        this.reviews = reviews;
        this.image = image;
        this.description = description;
        this.specs = specs;
        this.inStock = inStock;
    }

    getCard() {
        const stars = '⭐'.repeat(Math.floor(this.rating));
        return `
            <div class="product-card" onclick="shop.showProductDetail(${this.id})">
                <img src="${this.image}" alt="${this.name}" class="product-image">
                <div class="product-name">${this.name}</div>
                <div class="product-price">${this.price.toLocaleString()} грн</div>
                <div class="product-rating">${stars} ${this.rating}</div>
                <div class="product-reviews">${this.reviews} відгуків</div>
                <div class="extra-info">
                    <p><strong>Бренд:</strong> ${this.brand}</p>
                    <p><strong>Категорія:</strong> ${this.category}</p>
                    <p><strong>Наявність:</strong> ${this.inStock ? '✅ В наявності' : '❌ Немає'}</p>
                    <p>${this.description.substring(0, 100)}...</p>
                </div>
            </div>
        `;
    }

    getDetailView() {
        const stars = '⭐'.repeat(Math.floor(this.rating));
        let specsHtml = '';
        for (let key in this.specs) {
            specsHtml += `<p><strong>${key}:</strong> ${this.specs[key]}</p>`;
        }

        return `
            <div class="product-detail">
                <img src="${this.image}" alt="${this.name}" class="product-detail-image">
                <div class="product-detail-info">
                    <h2>${this.name}</h2>
                    <div class="product-rating">${stars} ${this.rating} (${this.reviews} відгуків)</div>
                    <div class="product-price" style="font-size: 32px; margin: 20px 0;">${this.price.toLocaleString()} грн</div>
                    <p><strong>Бренд:</strong> ${this.brand}</p>
                    <p><strong>Категорія:</strong> ${this.category}</p>
                    <p><strong>Наявність:</strong> ${this.inStock ? '✅ В наявності' : '❌ Немає в наявності'}</p>
                    <p style="margin-top: 15px;">${this.description}</p>
                    <h3 style="margin-top: 20px;">Характеристики:</h3>
                    ${specsHtml}
                    ${this.inStock ? `<button class="add-to-cart-btn" onclick="shop.addToCart(${this.id})">Додати в кошик</button>` : ''}
                </div>
            </div>
        `;
    }
}

// Клас Cart представляє кошик покупок
class Cart {
    constructor() {
        this.items = [];
    }

    addItem(product) {
        const existingItem = this.items.find(item => item.product.id === product.id);
        if (existingItem) {
            existingItem.quantity++;
        } else {
            this.items.push({ product: product, quantity: 1 });
        }
        this.updateCartDisplay();
    }

    removeItem(productId) {
        this.items = this.items.filter(item => item.product.id !== productId);
        this.updateCartDisplay();
    }

    getTotal() {
        return this.items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    }

    getItemCount() {
        return this.items.reduce((sum, item) => sum + item.quantity, 0);
    }

    updateCartDisplay() {
        document.getElementById('cartCount').textContent = this.getItemCount();
    }

    getCartHTML() {
        if (this.items.length === 0) {
            return '<div class="empty-cart"><h3>Кошик порожній</h3><p>Додайте товари для покупки</p></div>';
        }

        let html = '<div class="cart-items">';
        this.items.forEach(item => {
            html += `
                <div class="cart-item">
                    <img src="${item.product.image}" alt="${item.product.name}" class="cart-item-image">
                    <div class="cart-item-info">
                        <div class="cart-item-name">${item.product.name}</div>
                        <div class="cart-item-price">${item.product.price.toLocaleString()} грн × ${item.quantity}</div>
                    </div>
                    <button class="remove-btn" onclick="shop.removeFromCart(${item.product.id})">Видалити</button>
                </div>
            `;
        });
        html += '</div>';
        html += `
            <div class="cart-total">
                <h3>Загальна сума: ${this.getTotal().toLocaleString()} грн</h3>
                <button class="checkout-btn" onclick="shop.checkout()">Оформити замовлення</button>
            </div>
        `;
        return html;
    }
}

// основний клас магазину
class Shop {
    constructor() {
        this.products = [];
        this.filteredProducts = [];
        this.cart = new Cart();
        this.initProducts();
        this.initEventListeners();
        this.displayProducts();
    }

    initProducts() {
        this.products = [
            new Product(1, 'iPhone 14 Pro 128GB', 'Смартфони', 'Apple', 42999, 4.8, 324, 
                'data:image/jpeg;base64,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WgObdwsNDYchW3KWpZI0PY4PaRcOGoVpDsRhrDmZSRNO67cwNuberuDZulZfJGWX35JJm367O1UoVsyozblW/wAFg5n/AM2f+5P8Fg+a/wDmzf3IMZxWnDg5rhcOBBBvq0ixChKF9DRztMET6fMMkuaSeVpYbFr7yOdaxG8W0cb7ln7sCpzvY4/xJv7lSdszSHfFfrfKf/JVtXaYnSk14IuNQdxGoIX26rQbOUrBZkZYOZskzR2Byqf4JB81/wDNm/uWX0fuvzRVY24WHY9QMkBZKwSMJBLCXMvY3HGaQRu5Ctjf4JB81/8AMm/uVN+ztKd8ZPW+U/8AkpjHMe5zc+4pFBmyU0L4LXvE4yOu/cbF5JuQG6XtxdNTrGXXRk2xuHv9/TRu8rO7T0lfRsdQbvczO1/4ro2ptzlmXh5XSH5HYf8ARo+1/wCK+fkbh/0aP7f4ps250wt9OJL1MXDRkEZc0jCHaWddhB5LW3a9CybZnaWKgqnyxxSCklYxkrG53viyZiyUZjd7RmeCN4BB1tZbjOxWHHfSxfa/FDsTh30SLS3zuTdypsY9H4RcJcARWw684lafSC24Xv8A9QMJ+nQdr/wU+di8O5aWM9ec+1PyKw76LF9r8VG1dIEbe4V9Op/9x/Beht5hX06m/wBynPyLw76LF9r8U/IrDvosX2vxTZpicuNRYrUQ0VC4zRRzRT1dQ1rhG2OFwkjiDiOM572s3cgPo2WragoIoG8HDGyJu/KwAa855yrlQkREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQf/9k=',
                'Потужний смартфон з Dynamic Island, чіпом A16 Bionic та професійною камерою 48 Мп. Ідеальний вибір для тих, хто цінує якість та продуктивність.',
                {'Екран': '6.1" Super Retina XDR', 'Процесор': 'A16 Bionic', 'Камера': '48+12+12 Мп', 'Батарея': '3200 мАг'},
                true),
            
            new Product(2, 'Samsung Galaxy S23 Ultra 256GB', 'Смартфони', 'Samsung', 44999, 4.7, 289, 
                'data:image/jpeg;base64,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',
                'Флагманський смартфон з S Pen, потужною камерою 200 Мп та великим 6.8" екраном. Створений для професіоналів.',
                {'Екран': '6.8" Dynamic AMOLED', 'Процесор': 'Snapdragon 8 Gen 2', 'Камера': '200+12+10+10 Мп', 'Батарея': '5000 мАг'},
                true),
            
            new Product(3, 'MacBook Air M2 13" 256GB', 'Ноутбуки', 'Apple', 52999, 4.9, 456, 
                'https://cdn.pixabay.com/photo/2014/09/24/14/29/macbook-459196_960_720.jpg',
                'Ультратонкий та легкий ноутбук з чіпом M2, який забезпечує неймовірну продуктивність та автономність до 18 годин.',
                {'Екран': '13.6" Liquid Retina', 'Процесор': 'Apple M2', 'RAM': '8 ГБ', 'SSD': '256 ГБ'},
                true),
            
            new Product(4, 'Xiaomi Redmi Note 12 Pro 128GB', 'Смартфони', 'Xiaomi', 11999, 4.5, 567, 
                'https://cdn.pixabay.com/photo/2016/11/29/12/30/phone-1869510_960_720.jpg',
                'Доступний смартфон з відмінним співвідношенням ціна-якість. Камера 50 Мп, швидка зарядка 67 Вт.',
                {'Екран': '6.67" AMOLED', 'Процесор': 'MediaTek Dimensity 1080', 'Камера': '50+8+2 Мп', 'Батарея': '5000 мАг'},
                true),
            
            new Product(5, 'Asus ZenBook 14 OLED', 'Ноутбуки', 'Asus', 34999, 4.6, 178, 
                'data:image/jpeg;base64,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',
                'Елегантний ноутбук з яскравим OLED-дисплеєм, процесором Intel Core i7 та тривалою автономністю.',
                {'Екран': '14" OLED 2.8K', 'Процесор': 'Intel Core i7-1260P', 'RAM': '16 ГБ', 'SSD': '512 ГБ'},
                true),
            
            new Product(6, 'iPad Air 2024 128GB', 'Планшети', 'Apple', 28999, 4.7, 234, 
                'https://cdn.pixabay.com/photo/2016/11/29/08/41/apple-1868496_960_720.jpg',
                'Універсальний планшет з чіпом M1, підтримкою Apple Pencil та Magic Keyboard. Ідеальний для творчості.',
                {'Екран': '10.9" Liquid Retina', 'Процесор': 'Apple M1', 'Камера': '12 Мп', 'Батарея': 'до 10 годин'},
                true),
            
            new Product(7, 'Samsung Galaxy Tab S9 256GB', 'Планшети', 'Samsung', 32999, 4.6, 156, 
                'https://cdn.pixabay.com/photo/2015/02/02/15/28/bar-621033_960_720.jpg',
                'Преміум планшет з S Pen у комплекті, яскравим AMOLED екраном та захистом IP68.',
                {'Екран': '11" Dynamic AMOLED', 'Процесор': 'Snapdragon 8 Gen 2', 'RAM': '8 ГБ', 'Батарея': '8400 мАг'},
                false),
            
            new Product(8, 'Sony WH-1000XM5', 'Навушники', 'Sony', 13999, 4.9, 892, 
                'https://cdn.pixabay.com/photo/2018/09/17/14/27/headphones-3683983_960_720.jpg',
                'Бездротові навушники з найкращою у класі системою шумозаглушення та тривалістю роботи до 30 годин.',
                {'Тип': 'Накладні бездротові', 'Шумозаглушення': 'Активне ANC', 'Батарея': 'до 30 годин', 'Bluetooth': '5.2'},
                true),
            
            new Product(9, 'iPhone 13 128GB', 'Смартфони', 'Apple', 32999, 4.7, 678, 
                'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAAkGBw8PEBAPDQ8ODw4NDg8PDQ0NDQ8NDg4OFREWFhURFRUYHSggGBomGxUVITEhJikrLi4uFx8zODMtOCgtLisBCgoKDg0OGBAQFysdHR0tLS0tLS0tLS0tLSstLS0tLS0uLS0tLS0tKy0tLS0tLS0uLS0rKy0tLS0tKy0rLSsrLf/AABEIAOEA4QMBEQACEQEDEQH/xAAcAAEAAgIDAQAAAAAAAAAAAAAAAwQCBQEGCAf/xABQEAACAQIBBQYRCAgEBwAAAAAAAQIDBBEFBhIhMQdBUWFzsRMXIjVSVHFydIGRkpShssLSFCMlMlOCs8EkM1Viw+Hj8DRCQ9EmRYOEouLx/8QAGgEBAAMBAQEAAAAAAAAAAAAAAAECAwQFBv/EAC0RAQEAAgEDAgMIAwEBAAAAAAABAhEDBBIxITIzQVEFEyJSYXGB8COxwdEU/9oADAMBAAIRAxEAPwD7iAAAAOGB0jL26lk21k6cJVLqpF4SVsounF8DqSai/u4k6Rt197tdLHVYzw4XcxT8igye02x6dlPtCXpcfgHabOnZT7Ql6XH4B2m3PTqh+z5+lR+Adptz06ofs+fpUfgHabYS3bYL/l8/S4r3CNG1ae71QW2xfiu9L+GEuOn7b9oT9J/pgOn7b9oVPSf6YDp+23aNT0j/ANAM1u80HssKnpMfgIHPT4odoVPSY/ASMJbvdutthU9JXwEDjp+2/aNT0hfASHT9t+0KnpP9MgZdPy1x/wAFUw4VX/LQJHYs391/JV3JQnOpazk0l8oiuht9/FvDuywRA+gRkmk0001imnimuFAcgAAAAAAAAAHybdszqnT0cm28nHotPol3KDak6cm1Cimt6WDb4sFsbLSItfHayUPr65djjhGPFxk7RpBG6j2MPNXOR3Gl2ioTWqMeNaKJFihYupJQp0nOb2RhT0peRIbNI7ixlTk4uMqc1tpzTj6nsG0aVpS1cb1YcfASKVtbTu6rpxejSp66k1v73l24DDHvunT0/BeXLXydgpZEtoLBUlLjn1bflOzHj458nq49LxYzxslk2h9jS8yJpMMPyxf/AOfj/LFW+ybSdOahSgp6EtHRik9LDVgRnxYXG6nqz5emwuF7cfV1HqdHf08fFgea8VGQAACxZUtKaTWKWtlsJuqcl1i20LSHYR81HR2T6OW8mX1TxsqfYR81E9mP0UvJl9UVxkiLWNLGE1rST1N/kUy4pfC+HUWX8Xh9U3BM8qkpyyVcyckoylaOT6qEo65UlxYYtLe0Xw6sHY+3kJAAAAAAAAAHnHdBquplq8lLX0OphFPe6HQil61iXnhWuh3s26mD433SPmlnc2qjHSU4yeKWiscVisTfPikx3tnjnbUuSqjeHkMI0r6Jud5XtrapXVy4wdWFPodWeqK0W3KDe9jivJ3CnJjbPRbjsl9Ue6Lla2uq1L5Loy6FTlGpVh9WTcsVFPfw1+UnjxsnqjOy10i9eEm+GOn43DHnL1WLeZVL5ict+VVrHhSisOdl+O6j2Ogx/Bb+rdTibzJ3IZxLzJKKUTSZLRTrWFKTcpU4Nva3FYsdmF9bGeXT8eV3cYieTqH2UPNJ+64/ys70vF+WMXk6h9lDzSLxYflYZdPx/lYSsKP2UPNH3WH0Y3iw+jCVpBfUio8SWCZGXDNfhmnJ1HS983h5cQgY6eNluXVWIQJZ2poxJUtcZj1nRy9auOrG7op4cFRxUvVJ+U5OSfir0+C7449WGbYAAAAAAAAAebs+H9MX2r/Uq+P5pF54VrqOU7FyelHU1rTW8yLE7a/oFWWpuKXCsW2N0bayt9BYvVgtWJMRUru48b40hs0khVUtjArXz6p4rH5n+ExSNnmVH9FfLT5ojGvb6Cf4v5bmcTWV3aQTiXlTpDKJpKlFKJpKlDJF5UVjgLWGcRzRG3NYhkXlZ2ME9ZXPDfrHB1nS/eTux93+1mETB4FqWMSVbVbNfVl211Y/pdr7VM5OT316nTfCn9+b1eZNwAAAAAAAAB5tz468X/KVfwkXnhWtNIDHACjlGthq/vEipjX9BnLBrXpaWGtYvCLk8F3EXnFlce5W5zemdjcPFp7Vv8KM4tV2+fVf9D+Cy1RG6zFjjaPlp+zErK977O+F/LeTgXld2kE4F5RXnE0lEMol5UIZRLyoqJonbHJHJEysLEEy0UsQSNJVKsWdXHqXt3v9jPPH5vD+0em7b97j4vn/ANXYozeTVLNnr9a+F2vPTOPl99er03wsf783q8ydAAAAAAAAAA80boVXQyxeSezo7Uu9cEnzl54VrVyWKw4sMVzgYU6eCw2gU8p0HJYr+2RYRquj1I4R0ZYxxww/eWD9RacuUmkdk3tPk+2li3LU5b3Yrj/veKxarNeelKTWzQmo96qbS5iaiOy7n0MbN8vP2YmV8voPs2f4f5/8b+pTLyu/StUgXlRpWqQLyq1XnEvKhBJF5VbUMkW2yqGZaMqgqGkUsVplopUam001tWtFvLLPCZ43HLxW6oVFOKkt9eR76MLNV8nz8V4s7hfkp5s9frXwu154HFy++vS6X4WP9+b1cZOgAAAAAAAAAeYt0zrte8v7sS88K112lcShqTxXA97uEoTfL5divO/kAd8+wXnfyAhdRdhh3JvAjRtw5NrDUlwLf7pI5g9VTkZ8xFTHbNziONk/CKnsxMMvL6P7Ln+H+b/x2OpTJlehpUqwNZVbFSrAvKrYqVEXilivNFopYrzNIzqvMvGdQTZeM6rVGXUqCTJUq/ketrlB99H8/wAiuf1eJ9q8PpjyT9r/AMSZs9frXwu19w87l99V6X4WP9+b1aZOgAAAAAAAAAeYd03rte8v7qLzwrXWMSUOcQOcQGIDEAtr5Or+HIipju25mv0F+EVPZic2d9X0n2V8D+b/AMdnqQEr0tKlamayosUa0DSVSxSqxLxSxUqIvGdirUNIzqtUZpGVV6jNIzqtUZZnVeTJUrK1q6NSEuCSx7j1Mi+HL1XH95xZY/o2mbPX618LtvcPN5ffXmdL8LH+/N6tMnQAAAAAAAAAPLW6FcKrlO9mk0ncVI4PbjCWg/XFl4rXXsSUGIHOIDEDnEDKk/1nI1fZIqYmzNzmnZS0J4ztpyxqQWuUH2cePhW+Z5cfdN/N6HR9beDLV9cb/dvrNCtCrCNSlJThNYxlF4pow8PpcMplJljdyoq0C8qyjXgayq2NfWiaSs7FGqjSM6pVTSMslSqzXFlkqVJGsZVWnIszqFshnUcmRVK2ebl0o5XtqzTahVtqjS2vCMG0edy++vK48e3Ht+lv+69bmTQAAAAAAAAAeUc8/wDH3nhl1+PMvFa0xKAAByAAypP9ZyNXDzSKmNPRWrxk4+EZOzZp5xzsp6MsZ203jUp7XB9nDj4VvleTj7v3dvRdfeny1l643++j6lSqwqwjUpyU4TWMZR2NHN6y6r6jDPHPGZY3cqtXpmkq7W3EDWVnY1ldGsZ2NdXZriyyUa0jbFhkp1ZGsY1XnIllajbKsrWDZWqWrGb8sb+j31NeSMUcHL764s5q17EMkAAAAAAAAADyhnn1wvPDLr8eZeK1pSUOQAHIADKksXPipVX3eoa/MipjV2y1eMth4UzvqsKJdnt2DNbOGdnPRljO3m+rp78X2cePi3zPk4+793f0PX5dPlq+uN8/+x9JhVhWhGpSkp05rGMovFNHL4uq+twzxzxmWN3KoXUDXGpsae6Rviysai5Ztixya2tM6MY5slSci7nyqGUiNsbWDZFrO1g2UtVtWc3F+n0e/g/Uji5PfXJnd2vYxkgAAAAAAAAAeU8+qUoZRvIzWEvlVxLDVslVlJeppl4rWiJQAcgAAElD/U5CrzEVMa+yjjHxsvh4Zcl9VnRLstq91V0epW17eJBpx479a2maWc87KejLGdtN/OU9+L7OHHxb5jycfd+71ej6zLgy1fXG/L/r6bKpCrCNSlJTpzWMJR2NHPjdXVfTYZ454zLG7laW+jtOnGq5NFeM6cHNnWorTOmOLPJWlIbc2WSJyK2srWDkVtVtYuRTau20zeoSeUrenFYzlKhGMeGThDV5Tk5PfXHjl3Tf63/b1+ZrgAAAAAAAADy9uoddr3lvdReeFa6uSgAAcgTWlrUrSUKUXOT3lgsFwtvUkBeu8i3FupTqRi4SpVIuUZqWi9BtavERUxpMmx6j7z/Ivx+GHNfxJq81FN+TjZopjN3TVSeLxe17SHUxIS3+auck7OWhPGdtUfzkNrg+zjx8K3zLk4+71nl3dF1mXBlq+uNd8u3CpBVKclOE1pRlHY0Z4X5V9F3zPHuxu5XVspTwxO7jcnNlpo6tQ3tebyZoZTKXJhckbkVuSlrFyK7RtlRjpyjHspJeVkbUzz7cbfo7Lmr19tPC7b3DDk99cnT/AA5/fm9XmTcAAAAAAAAAeXt1Drte8t7qLzwrXViUOQAADtuZUUqdWf8AmdTRb39FRTXrkwLmdM8befey9lkVLoeS/wBX95/kacfhzc3uQX88ZYb0ec0acU1NqjRDVw0QOCEt3m9l2Vs3TnjK3m+qhtcH2cfzW+ZZYb9Y7ek6u8N1fXGrGXbqOl1MlKMkpRknqcXsZ0ceWsfV1dTzz5Xy0cq2IvI8657Y9EK96O40yO4240h3I22eQaWlUct6mv8AyepfmWw9a5erz1hr6tzmp19tPC7bngY8nuqen+HHrAzbAAAAAAAAADy9uodd73lvdReeFa6sSgAAcgb3NW9UJypSeCqYOHfre8a5gNrnHLGhPvZewyKmOk5OlhSb4HJ+pGvH4c/LN5yKT163te00bOMCKlxolQ0SBlCmVRa2dOyVWGg9Ul9SXA+B8RthxTkx181sLv0aevRlTk4TWEo7UcuUuN1fKzDEjY5xJ2nZiTs27Tkqh0OksfrS6qXFjsXkOnCajzOfPvz/AGTZov6cs/C7bngc/J7q7OD4cesjNsAAAAAAAAAPL26h13vuW91F54VrqxKAAAA5Tw2amtae+mBaq5QrVMY1KjlFU6urBLH5uW3DaRUxq6EsKOHZTa8WCZrxe1llP8n8I8C6xgQGiVNuYwINrNKkFWxtFgzo4rqrYrt7kyNzDDVGrFdRP3Xxc3P08vBObH9XRPWOn3FCdOThUi4yi8HF7x5OWNxur5URlRsMkWnRJ6Ul1EHi+N7yNOPHd2x5+Ttx1PNdilI6nBIxzOf03Z+F2/PE5c/dXocPsj1mZtQAAAAAAAAB5e3UOu97y3uovPCtdWJQAAAADKntfJ1fw5EVMUKL6iK/ek+Y04/CmXurLAugwINslEhG0sIkIWacSYLlE1xTG0tJndx1thWWV8kQu4asI1oL5ue8/wB2XFzeXF1HTzmm55bWbdIVjU6K6MouNSLwkmvq8b4jx+zKZdtnqwzymM3XY7ejGnFRjsW/vt77OnGTGaefllcruuJyBIzzKf01Z+F2/tRObP3V3cXsj1qUaAAAAAAAAADy9uodd77lvdReeFa6qShyAAAAMqe18nV/DkRUxr7f6vjZfj8KZ+UmBdVkkQhnFECaCJFiCJgsUzTEXreR1cdaY1tLaodWNb41JeWMayxSSqpYKeG1di+Iry8M5Jv5q83F97P1jrldOLcZLCUdTTPOyll1Xm3Gy6qtUmUWkWMx39M2Xhdv7UTnz91dfH7Y9blGgAAAAAAAAA8u7qHXe+5b3UXnhWurEoAAADkDmntfJ1fw5EVMUbddSu6y+HhTO+qVIsozSIQzigJYkiaBKViBeC1RZ0YVaL9vM68a1xrY0KhrK1lYZSyfGvHV1NSK6mXD+6+LmM+bhnJP1V5eKck/V026hKEnCacZReDTPKylxuq4u2y6q3mG/piy8Loe1E58vNdGHtj1yUXAAAAAAAAAHl3dQ6733Le6i88K11YlAAAAAMqe18nV/DkRUxVto/Np/vSXqRfD2ss7+PTNIsqzSIGcUBLEkSxJE0C8Snps1xqVylI6sKvF6hUN40lXqUzWVpKq5YyVG5jvRqxXUT4f3ZcXMY8/BOSfqjPCZ/u67mRRlTy1ZwqRcZxvKCkn38TwuTG45WVnJqaetzNIAAAAAAAAA8u7qHXe+5b3UXnhWurEoAAAABlT2vk6v4ciKmIrKONF8U2/UjXjn4HPyXXJ/AkBmkQM0BnElKWJIliWgmgzTFKzTkdONWi1Skb41eVdpVDWVpKt05mkXlaHIr/4htvC7TmpnhdZ8fL+P9RTLy9UHIgAAAAAAAAAeXd1Drvfct7qLzwrXViUAAAAA5p7XydX8ORFTGWSF81958yNuH2uTqPexlDBtcAs0tLubEiEs0QM0SJIkpSRJglgzSJTwZvjUxZpyN8atKtUpG0rSVapzNJVpWoyE/8AiC18LtP4Z4fWfHy/j/URXqo5QAAAAAAAAAeXN0/rvfcv7qLzwrXVyUAAAAA5htfJ1PYkRUxnkf8AVfffMjfh9rj6j3pbiG/4mWynzV478kKRm2ZIDJASRJEkSYlJEvBNBmuNSngzfGrRYpyNsatKs05msq8rW5vv6ftfDLX+GeL1fxsv78kvVhygAAAAAAAAA8ubp/Xe+5f3Il54Vrq5KAAAAAcx2vvKnsMipiTI/wCq+++ZG/D7XH1HvWJmjKIHEzs03l3BIqsyRIzQGaJiUkS0EsGaRKaDN8amJ4M1xq0TwkbSrbUc3X9PWnhlpz0zxur+Nl/fks9XHMkAAAAAAAAAeXN1BfS99rx+f18XUrUXnhWurkoAAAABzTSxeLw6ip7DIqYkyN+q+++ZG/D7XH1HvWKhoyiCTK1pPRkiumjlIhLJEjNEjNExKSJpBNFmsSlizWVaJoM1lSq5srHLtpi8P0u18eunqPJ6r42X9+TSeHq85kgAAAAAAAADzBurUHDLF6n/AJqkJrjUqUH+ZeK11IlDkAAAAI7e6pLyxaIpGeRZfNyW+pv1pfzNuG+jl6mfiizUNGUitNkNJEaquL50V2vIt05qSxX/AMJSzwJ0MkhoZImQSRLxKWJpEpYmsSlgaxO0WZVJ1svWqjrwu6LeHBTcZS9UH5DyOou+XJpPD1YYLAAAAAAAAAD4/u6ZpTqKGU7eLl0Gn0O8jFNtUotuFbDgWMlJ8GD2JlpUWPihZUAAAOAD4VtWtd0CFVHSk5xWNOf1o8D4CMcu2ozwmcWvllOS1SS4pamb/eY1zfdZT5Ip1o9lHyojun1WmF+iCVWPCvKR3T6rzGsI19F4xlg+6R3T6r9q/bZQhLVNqL4cepf+xpjyY3ypcLPCyrmn9pDzkW7sfqr236Mlc0vtIeeie7H6p7b9GSuqX2kPPRMzx+p236JI3dL7Sn58S8zw+sT236M1e0ftafnovOXD80Tq/RXvMtwitGj1c3qTS6lPh4ynJ1eOM1j61aYX5vpe4HmdVU5ZVuYuMdGULTS21JS1TrLiSxinv6UuDX51aPuJCQAAAAAAAABw0B0PODcmyXdzdSnGpaVJNuXyZxVKTe+6ck0vu4E7Rp12e4XS/wAuUKqXHbRfvE9xpj0iqf7Rn6LH4x3GjpF0/wBo1PRY/GO4056RdP8AaFT0WPxjuNHSLp/tCp6LH4x3GmPSJhvZSqL/ALSL98jZpHPcDovbftd7aYfxAlx0gaGH+Pnjjt+Tf1AOOkDQ7fn6N/UAy6QNDt+p6MvjAdIG37fqejr4wHSBt+36no6+MB0gbft+p6MvjIHHSBodv1PRl8ZIdIGh2/U9GXxgcx3Abffv6uHFbpe+B2LN/ccyVaSVSpGpdzjhgrhx6Fj3kUse5JtDY+hQikkkkkkkklgklsSRAyAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH//2Q==',
                'Надійний смартфон з чіпом A15 Bionic, подвійною камерою та тривалою автономністю.',
                {'Екран': '6.1" Super Retina XDR', 'Процесор': 'A15 Bionic', 'Камера': '12+12 Мп', 'Батарея': '3240 мАг'},
                true),
            
            new Product(10, 'Xiaomi Pad 6 256GB', 'Планшети', 'Xiaomi', 15999, 4.5, 234, 
                'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAAkGBxAQEBAQEBIQDw8VEBAQEA8QFQ8PDxAPFRUWFxUVFRUYHSggGBonHRUVITMhJSorLi4uFx8zODMtNygtLi0BCgoKDg0OGhAQGislICAtLy0tLSstKy0wNi0tLS0tLS0tLS0tLi0tLS0tLS0tKy0tLS0tLS0tLS0tLS0tLS0tLf/AABEIAOEA4QMBIgACEQEDEQH/xAAcAAABBQEBAQAAAAAAAAAAAAAAAQIDBAYFBwj/xABLEAABAwIBBQwECggGAwEAAAABAAIDBBEhBRIxUXEGBxMyNUFhcoGRsbIic6GzI0JSU2KTwcLR0hQVFiUzVIOSQ4KEouHwY+LxNP/EABoBAQADAQEBAAAAAAAAAAAAAAABAwQCBQb/xAAzEQACAgECAwUFBwUAAAAAAAAAAQIDEQQhBRIxIjJBUcEGgZGh0TRSYXFysfATFSMzQv/aAAwDAQACEQMRAD8A9xUNXO2ON8j8Gta5zj0AXKmXE3autQVPVaOwvaCgPPMr7qamofhI+JhJDIoyW4dNsXGyoOqKg4F8p2yf+y41ZVcH6XPYNGwm58o7lF+tAR6JF8AQSM4k84GpWJHOTtGWbXJ/f/yg187Ri+cAanPPsBWfbli+aL2xtfVinz5TDfjh2zO+0JgHdZlKVwBE0hBxBEjyCO9L+nzfOy/3v/FcHI82dwttGfnDa7E+1dMO0IDN5e3aVeeYKeSUHOzDIHyOe52izBfWudNFloek99eL85mlH38EzcaA7KkN8fhJXdoY8gr16QXUxr5lk8LivF5aK2MIxTysnkjabLRFw+uI1/pD/wA6hndlZhAfLXNJ0Xnlse3PsvUJqFull2O1t0HaNCpTteAQ9okbzkae1pXUI19J5X7GWv2gnJ91ep5yajKnz1b9fL+dNNXlP5+t+vl/MtlNQRvvwTsw/IOLe44hcmsgfHx22Hyhizv5u1ejVotNYtpP5Hp1cSVnTr5HBNblL+YrPr5fzJv6wyj/ADFZ9fN+ZdJ7lA9yvfCqvvM1LUy8in+sco/zNZ9fN+ZMkyvXNIDqqrBOi882P+5WHPUU2a9ua7sPOCqJ8Ogls2dRvb6kc2Wq5ls6qrG3xHw8+P8AuTP2jrP5yr+vn/Mor3HAy/5H6tVlzaiEscWn/wCjWvNtqcDSnk6/7R1n85V/Xz/mR+0dZ/OVf18/5lw0Kkk7Z3R1hw/TKs/15yPMo/13U/zNR9bL+K5CEB2W5fqxoq6obJph95azcbvn19FI3hZZKymJGfFM4veBrY84g9GhedKeDQUB9qZPrGTxRTRHOjkjZIx2tjwCD3FWFlt6518j5P8AUD2OctSgBCEIAXA3dvAyfUX5wwDbnt/Bd9ZvfC5Pm2x+YIDwHdjU5jGY2u77CsqMqEXs4i+B2al293b8IhtKz4kY9tj6Oba2IDc0AXGbpLib485K6bOUOdlE2GJ5039YnWqkBYHxmQOMecOEDCGvLL+kGk4A2viuvlqbJjo2ijirI5c4Fzp5IpGFljcBrWjG9vaoydGo3Jy50ROsN+1d1rvsWa3HO+A7h4rvtdiOxdeBBk9xPKkPXm8j1689eQ7ieVIevP5Hr156tr7rPiPaX7TD9PqyB6geFO5QvXEjw4MoVNMx/GGOsYOGwrmVEMkYJb8KznB49vtXakVV5VUZOLzF4N9N0l13MvUUMctzCQx/PGcGn8vguDUNc1xa4FrhgQdIWuyvRYGaP0XNxeBzj5Q+1c+SJtXHY2bK0Wa77D9E+xetpNdJvkn1PoNNqeym3t+xmHuURcnztLSWuFiCQQdII0qBxW6diPUigkaHixwPM7V/wq59IZj8Hjin7FKXJkrc4fSGg6+hYbkpbmiuWNjnvaQbHA6k1WpPTH0x7VWXmThys0iIQhcAFNBoKhU8GgqUD6w3qnA5HoOiG3aHuWsWS3p+RqH1b/ePWtUAEIQgBZrfFP7vm2x+YLSrO74PJtV1We8agPBMuZMFSwC+a9pJaebHSD3DuWb/AGWm6O9bHOSZy7wcmOO5ebo70rdyst8SB7VsM5GcnKiSDJVGIIwwY6zrKutdiOxQ5yVrsRtCkgzu4rlSHrzeR69eevIdxPKkPXm8j16+5W1d0+J9pvtMP0+rIHqB6neq8i4mjwoFeRVZFZeoHtVPLua4D8nxZ7804tcHNdsIN1jMmG0rhzWK12UKsUsDnf48jSyJvOAcHP2WwHSs3k+lLAXO4x5tQWmqtuyOPA9XS9muUn49Dm7q6XiTAcb0H9YDA9o8qzTnLb5cZekm6DG4bc4N8HFYUlb28HvaCfPVv4bASm3QmlcM3YFlbnekOMNPSNe1QPGdjz8/SpgbIlbf0m6ecfaFTZFMsjIppFK9t8R2hRLFKLTLQU8GgqBTwaCoQPq7en5GofVv949a5ZTes5HoPUfectWoAIQhACzm+If3ZVdWP3jFo1m98bkyq6sfvGIDw7OSXTLouujkfdF0y6M5APzkrXYjaFFdKw4jaEBxtxPKkPXn8j16+5eQbieVIevP5Hr2EhaaFmLPifab7TD9Pqyu8KB7VacECC4LiQ1oF3OdYNA1krt15PBg/I5/BEmwxKq5QrGU/o24WoPFiGhvS8jRs0pK3LBddlJ6LdDqlwsT6sHRtXLjgay9rlxxc44ucekqYU83T4/Q9Sqjl3s+H1IHRue8yzOz5D3N6ANSHlSPKbHGXEAYkmy2RrUFhGvmb3ZQ3RSBlG++l72MHZ6R8G96wi7267KQlkEcZvHEC0EaHv8AjO+zYAuBdVSeWfR6Gp10rPV7gSkQkK5NgJzTbQmpVAEkj+M3tGrpHQq7m847QrjESQ3xbp5269n4KiyCaO1MoKaDQUSRau5EPOsrWGWJ5PrHes5HoPUfectWspvWcj0HqB5nLVrkkEIQgBZrfIP7rqtkfvGLSrMb5XJdVsi96xAeE3RdR3RddHJJdF1HdF0BJdK04jaFFdKw4jaEBztxHKsPXn929exWuvG9xcgblSIuuAHz3sC48R/MF6pUV0hwj+BbzvNnTHZzN9pW3TLMXg+O9oqnPUxecLl9WWa2qig/iHOk+LCzF526h0lcKumkqLGWzYwbtgYfQHS75RUgja25GJOlxxcT0kqCV61qn73wPLqUYdxb+ZG82wGAVWVylfc/jzBceuy1TxXBfwjvkRWd3u0D2qxvBuoonN9lZLrWlxsAuJl7LzWNdDAQ5xBbJKNFudrD4lcjKm6CWYFjbRRfIZe56zufwXGJVMp56HuaXh/K+az4BdIUXSKs9UEISqCQSgJAnhQyBQnhIEq5OGD2B3Qdf4qvIy3/AHSrN1DPzbFVdDs5LK28n1TvV8j5P9QPM5atZTes5HoPUfectWsheCEIQAsvvmclVeyL3rFqFlt87kqr2Re9YgPA7ouo7ouuiCTORnKO6M5ASXSsOI2hRXTmHEbQgOfuRP7yjvoz5vI9ekVWUYWcaRmweke5t15Xkf8A/Y3ry+Vy0dWV7XDalKtt+Z4XEtDG+5Sk+i9TsVm6SFvFD3nYGjvP4LhVu6qU4MYxnSbvd7cPYuXVPXPlctN0Yx6EUaCmH/PxJa3KU0v8SRzhqvZvcMFRcU4phWSR6cEksIakJSlIqmWCFCChQSCVIhcgUJ4KjS3UkNEl0XTEKSMD7qOXmTkx6qv7jOodT6s3q+R6D1H3nLVrKb1fI9B6j7zlq1gLwQhCAFld9Dkmr2Re9YtUspvpck1eyH3zEB8/XRnJt0l10QPui6ZdCAfnJzDiNoUSVmkbQgOZkNmdXMGt8vletlPk1p0lx7beCyW5kXyjF6ybyPXokkBK9fh8mq2l5kqqMt2jMzZNiHxL7ST4qhPRsGhje4LR5T4OEZ0z2RDSM8gOOxuk9gWRyjujixETXP8ApO9BvYNPgrbbYx6yJcILwKlW0N0Ady55nHO3u/5TKjKT36bDoA/FVuGdr7sFglqY52bK3BeRdzb6MfYVGQqwndrPipWTXwOnWkb4yeDlwaHoQhWNnIIQhRkBZKhCEAlSJbKQCbIrVPRSycSOR/S1rnD2BMrqOSItEjHMJBIDhYkKu/uEwa5sH1LvV8j5P9QPM5atZTes5HoPUDzOWrWAvBCEIAWT31OSavZD76NaxZLfVP7oq9kPvo0B893RdMui66IH3RdMui6AfdKw4jaPFR3TmHEbQgOdknKDKasbPI1z2MfKS1lg43a5osToxIV/K+76qlu2ANpGH5v0pu2U4j/KGrO13Gk6zvFU10rJJcqZKbHyzOeS57i5xxLnEucT0k4lRoQqwCEIQAlBSJQgLTTcApUyLQE9b4yykUvqCEKzSUb5L2sGjjPdgxu0/ZpUkFYBdCmyVI8BxAjYdD5DmtOwaXdgKtRcFFxBwj/nHgEDqM0DabnYmSSuebuJcdZxKjmKJW+RKykpmac+d3R8FH9rj7FMyvzP4UcUWotaC/8Audc+1Uw1PDU5mUSeerJpa6V/Ge920krl5ScbtxOg9y6AaqGVhi3YVXb3TvT451g+oN6zkeg9QPM5atZTes5Hyf6geZy1ayHpAhCEALJb6/JFX/R99GtasjvsckVf9D30aA+droukJRddEC3RdNui6AddOYcRtHio7p0ZxG0eKA4FdxpOs7xVJXa7jSdZ3iqS5JBCEIAQhCAEoSJzG3NkBZjGATrJbLo0dI1oEkouDjHHzv8ApO1N8favQSwjPKSW4yjoRYSSktj+KBbPk6uofS8VPLNnWAAa0cVjeK38T0nEpJpS83didHQANAA5h0JoC4byZ5TbFAT2hK1qu0WT5ZeI0kDS82axu1xwClFEpJdSoAngLsx5NhZ/EeZHfJi9Fn9xGPYFaiMQwbBHtfnv8Sq3bFGaWoiuhnw1czLIxZsK3YEbsHQQ2+iCw97SFld2VPEx8XBhzQWuu1xzrEEaCuJ2RlHYt0eoU7VHB9G71nI+T/UDzOWrWU3rOR6D1H3nLVqg9sEIQgBZDfa5Hq/6Hvo1r1j99vker/oe+jQHzpdF0iRdEDroumoQDrpzDiNo8VGnR6RtHigOJXcaTrO8VSV2u4z+s7xVJckghCEAIQhACu00Nm5x0nBo6Najpae/pOvmD/ceZoXXp4AfhJOIDYN0Z7x8UfRGF+5X0w35mcWS5UNo6YNHCSC4/wAOM/HOt30fFPle5xLnG5KWR5ec46e4AcwA5h0Lo0GRJZRnYRR/Oyei3sGl3YFe3k8+yxLeTOa1q6OTskTTYsbZnPI/0Yx/mOnYMV2IIKSDEN/SJB8aTCMHoj5+3uSVeUXycY4DAAYNA1ADAKmVqiYp6lvaC97FioaaHjH9Jk1YshB2aXdttiWorXvsCbNHFY0BrGjoaMAqRem5yy2Xtmdpy3k8k4KmY5VWqZhWWVhxJFtj1mt2Z9KHqv8AELvtcs9uudd0XVd4hdVTzLBo4csahe8+j96vkeg9QPM5atZTes5HoPUDzOWrWo+jBCEIAWP33OR6z+h7+NbBY7fd5GrP6Hv40B85XRdIkupIHXRdNui6AddLGcRtHimXToziNo8UBx6/jSdd3iqSuV3Gk67vFU1BIIQhACs0dLnkk+iwcZ2roGs9CfQ0RfdzjmxjjP6dQ1lXMZHNijGa0XsOYDnc4/arYV53YeyyS0cQeS7iQx6sceYDW4roQUr5zcAMjbhnHCNg5hfnPRpKmZSMjDQ++aMWQ6HOJ0vk+TfVptbRpSyzufa9gBg1rcGtGoBdTuUVhHmX35exag4GHiN4WT5yQDNB+jHoG037ETVb5Dd7i49JVVqW6xzvbMMll5ZJnJM5MCcFnlYcihPaEgCkaFTKw5bHNCkaka1SNaqJWFMmK0LPbrONF1XeIWmbGs7uxZZ0XVf4hWaW3mtSNXD2v66959G71fI+T/UDzOWrWU3q+R8n+oHmctWvWZ9CCEIQAsdvvcjVn+n9/Gtisbvv8jVn+n9/GgPm+6QaShNBxKkgehNui6AcnR8YbR4qO6dGcRtHigOVXcZ/Wd5lTV2u40nWd4qvT075HZrGlztQ1azqHSoJIl06LJ2Aklu2O12t0Pk2ah09ytQ0kUGL7Sy8w0xs/MfZtVarqi8kk3K0RqxvID6moLrNaAGjBrG6B0Aa126OEUrMbGpdYu5xFzhvS4aeg9IFq1BTcABI4fDkXYD/AITTocfpnm1Dp0OaL6dKquuxsjBqbubsroPuSSTiSbknElPCQBKvPlMwPcW6UJAFIAqZTOQCe0IaFKxqplMrkwa1TMYnRxq5DT3WadhnnZggjiVqKmJV2noleLI4m58jmsaPjOw7BrPQFm55TlywWWYp35eI7sqU1DdZPfFjDX0458x9xz6QuzlbdRZp4K0TPnpB6bvVs+3HsWEyvV8K8O9K9jdzzd7iec6l7Oj4ZdU/61rx+B6vC9JcrVbPb8D6h3q+R8n+oHmctWspvV8jZP8AUDzOWrXpH0gIQhACxm/ByNWf6f38a2axm/DyLWf6f38SA+bUnOkuuhXtfwFMXMja0tfmPZbPeL456kgooTUIBydGfSbtHio06LjN2jxQFQsa6VwffNz3XzbA8+i6sS1oaMyMCNmoc/S46Sdqp1Js9/Xd4qu56vq6Ek8k11eyPCMZni7Wm0bTofJ09DcDtI6VyQVoWN4kbeKxuaOk6XHtN1zdZyoz6ifLEkuXEkm5JuSdJKlAT44U/g15U7DyZTRFZKGqURp7YlnlYcOaIw1Pa1TNhViKmJ5lRKxFUrEiCONW4aclXqag6F1KehCyyuy8R3MFuqS2Rz6eiuunFShoubDnxVSsyxDEHBnwrhpsWiNvXkPoj2rIZY3SGS9yJBfijOZTNPSeNIvR03B7be1c+VeXidU6G/UPL2Rp8oboo2BwhDXkaZXnNgYdvxj0D2rGZSy66Q5xcZHfOSCzG+rj/HuXGrMoF5BJzraBoY3qtGCovkJ04r3KoUaaPLUv5+Z9DpeHVULZblmesLiTcucfjuxd2alCw3uolJHoK5nOUup6KWD6z3quRsn+oHmctWspvVcjZP8AUDzOWrXBIIQhACxu/A0nItZb/wAB7BPGStkqGXcmMq6aemk4ksT43EaRnC1x0g49iA+Rrqed8RZGGNcJADwribtcb4Zo5le3S7mqvJ0ro6mNzQD6MwB4CVvM5r9HZpHOuLwzflN7wpIJEKPhW/Kb3hHDN+U3vCAkTmOxB6QVDwzflN7wk4Zvym94QEFbx5Ou7xVVdKuzJCJGEXIHCMuL5wFs4dBwO26o5gVkJqIGN03W9o6Jj2MliIc0i51g84Kw2aP+3VzJ2Upqc3ieW30ttdp2grNq4O2PYeGjJqtPK2PZeGjdfoNxgk/QDqWXG6yr5nM+ral/a6s+VH9W1eW9HqH4r5nlf27U+a+f0NS3Jx1KePJh1LIjdhWfKZ9W1A3ZVvy2fVtXD0GofivmcvhuqfjH5m6hyXrVnMhj4z2NOom7v7RivNKndNWSYOlIGprWhvdZc6arkfxnvcNRJt3aFbVwpPe2b/JCPBbJf7J/A9Krd1FNFcNIcdbr2/sbd3fZZjKm6qSW4xzfpfBx/VtN3dpOxZgPI0d9sVGW3xNye1evRXRQv8cd/wCeJ6On4XRTull/iWqvKLn8Yl9tAODG9VgwCoySE6Tf7E/MGoo4Maj7V3OyUup6CSXQhQpuDGo+1HBjUfaqzohUkWgp3BjUfatDuP3IVOUp2RQxv4MuHCzEHg447+kS7Re2gaSgPpHetYRkegBwPADzOWqVfJ9IyCKOGMWZGxsbR9FosFYQAhCEAJClQgK1f/CfsWPQhAKkCEIBUIQgEKru4zkIQDUIQgFCChCARCEIAShCEAoTUIQAlCEIBEIQgHBbXJv8JiEIC2EqEIAQhCA//9k=',
                'Продуктивний планшет з високою частотою оновлення екрану 144 Гц та потужним процесором.',
                {'Екран': '11" LCD 144Hz', 'Процесор': 'Snapdragon 870', 'RAM': '8 ГБ', 'Батарея': '8840 мАг'},
                true),
            
            new Product(11, 'Asus ROG Strix G16', 'Ноутбуки', 'Asus', 67999, 4.8, 145, 
                'https://cdn.pixabay.com/photo/2020/10/21/18/07/laptop-5673901_960_720.jpg',
                'Потужний ігровий ноутбук з RTX 4060, процесором Intel Core i7 та екраном 165 Гц.',
                {'Екран': '16" FHD 165Hz', 'Процесор': 'Intel Core i7-13650HX', 'GPU': 'RTX 4060', 'RAM': '16 ГБ'},
                true),
            
            new Product(12, 'Samsung Galaxy Buds3 Pro', 'Навушники', 'Samsung', 6999, 4.6, 445, 
                'data:image/jpeg;base64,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',
                'Компактні бездротові навушники з активним шумозаглушенням та якісним звуком Hi-Fi.',
                {'Тип': 'TWS вкладиші', 'Шумозаглушення': 'Активне ANC', 'Батарея': 'до 8 годин', 'Bluetooth': '5.3'},
                true)
        ];
        this.filteredProducts = [...this.products];
    }

    initEventListeners() {
        document.getElementById('searchInput').addEventListener('input', () => this.applyFilters());
        document.getElementById('categoryFilter').addEventListener('change', () => this.applyFilters());
        document.getElementById('minPrice').addEventListener('input', () => this.applyFilters());
        document.getElementById('maxPrice').addEventListener('input', () => this.applyFilters());
        document.getElementById('inStockFilter').addEventListener('change', () => this.applyFilters());
        document.getElementById('sortSelect').addEventListener('change', () => this.applySort());

        ['brandApple', 'brandSamsung', 'brandXiaomi', 'brandAsus', 'brandSony'].forEach(id => {
            document.getElementById(id).addEventListener('change', () => this.applyFilters());
        });

        window.onclick = (event) => {
            if (event.target.id === 'productModal') {
                this.closeProductModal();
            }
            if (event.target.id === 'cartModal') {
                this.closeCart();
            }
        };
    }

    applyFilters() {
        const searchText = document.getElementById('searchInput').value.toLowerCase();
        const category = document.getElementById('categoryFilter').value;
        const minPrice = parseFloat(document.getElementById('minPrice').value) || 0;
        const maxPrice = parseFloat(document.getElementById('maxPrice').value) || Infinity;
        const inStockOnly = document.getElementById('inStockFilter').checked;

        const selectedBrands = [];
        ['brandApple', 'brandSamsung', 'brandXiaomi', 'brandAsus', 'brandSony'].forEach(id => {
            if (document.getElementById(id).checked) {
                selectedBrands.push(document.getElementById(id).value);
            }
        });

        this.filteredProducts = this.products.filter(product => {
            const matchesSearch = product.name.toLowerCase().includes(searchText);
            const matchesCategory = !category || product.category === category;
            const matchesPrice = product.price >= minPrice && product.price <= maxPrice;
            const matchesStock = !inStockOnly || product.inStock;
            const matchesBrand = selectedBrands.length === 0 || selectedBrands.includes(product.brand);

            return matchesSearch && matchesCategory && matchesPrice && matchesStock && matchesBrand;
        });

        this.applySort();
    }

    applySort() {
        const sortValue = document.getElementById('sortSelect').value;

        switch(sortValue) {
            case 'price-asc':
                this.filteredProducts.sort((a, b) => a.price - b.price);
                break;
            case 'price-desc':
                this.filteredProducts.sort((a, b) => b.price - a.price);
                break;
            case 'rating':
                this.filteredProducts.sort((a, b) => b.rating - a.rating);
                break;
            case 'name':
                this.filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
                break;
            default:
                this.filteredProducts = [...this.products].filter(product => {
                    return this.filteredProducts.some(fp => fp.id === product.id);
                });
        }

        this.displayProducts();
    }

    displayProducts() {
        const grid = document.getElementById('productsGrid');
        const resultCount = document.getElementById('resultCount');
        
        resultCount.textContent = `Знайдено товарів: ${this.filteredProducts.length}`;

        if (this.filteredProducts.length === 0) {
            grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: #999;"><h3>Товари не знайдені</h3><p>Спробуйте змінити параметри фільтрації</p></div>';
            return;
        }

        grid.innerHTML = this.filteredProducts.map(product => product.getCard()).join('');
    }

    showProductDetail(productId) {
        const product = this.products.find(p => p.id === productId);
        if (!product) return;

        const modal = document.getElementById('productModal');
        const detailDiv = document.getElementById('productDetail');
        
        detailDiv.innerHTML = product.getDetailView();
        modal.style.display = 'block';
    }

    closeProductModal() {
        document.getElementById('productModal').style.display = 'none';
    }

    addToCart(productId) {
        const product = this.products.find(p => p.id === productId);
        if (!product) return;

        this.cart.addItem(product);
        alert(`${product.name} додано в кошик!`);
        this.closeProductModal();
    }

    removeFromCart(productId) {
        this.cart.removeItem(productId);
        this.updateCartContent();
    }

    openCart() {
        const modal = document.getElementById('cartModal');
        this.updateCartContent();
        modal.style.display = 'block';
    }

    closeCart() {
        document.getElementById('cartModal').style.display = 'none';
    }

    updateCartContent() {
        const cartContent = document.getElementById('cartContent');
        cartContent.innerHTML = this.cart.getCartHTML();
    }

    checkout() {
        if (this.cart.items.length === 0) {
            alert('Кошик порожній!');
            return;
        }

        const total = this.cart.getTotal();
        const itemCount = this.cart.getItemCount();
        
        if (confirm(`Оформити замовлення на суму ${total.toLocaleString()} грн (${itemCount} товарів)?`)) {
            alert('Дякуємо за покупку! Ваше замовлення прийнято в обробку.');
            this.cart.items = [];
            this.cart.updateCartDisplay();
            this.closeCart();
        }
    }
}

shop = new Shop();