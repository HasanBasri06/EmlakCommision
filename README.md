# 🏢 Project1 – Real Estate Transaction Management & Commission Service

Bu proje, bir emlak danışmanlık firmasının **sözleşme sonrası operasyonlarını** dijitalleştirmek ve otomatikleştirmek amacıyla geliştirilmiş bir backend servisidir.  
Sistem, bir emlak işleminin anlaşmadan tamamlanmasına kadar olan süreci takip eder ve doğru finansal dağılımı yapar.

---


### 🎯 Amaçlar
- İşlem sürecinin uçtan uca dijital takibi  
- Otomatik komisyon hesaplama  
- Şirket ve danışmanlar arasındaki gelir dağılımının standartlaştırılması  
- Tutarlı, izlenebilir, genişletilebilir bir backend mimarisi sağlamak  

---

# 🧱 1. Teknik Mimarinin Genel Yapısı

Bu proje modern backend uygulamaları için standart olan **katmanlı mimari** yaklaşımıyla tasarlanmıştır:


### 🔹 Kullanılan Teknolojiler
- **NestJS 10** – Modüler, test edilebilir Node.js framework  
- **Mongoose** – MongoDB veri modelleme  
- **MongoDB Atlas** – Cloud veritabanı  
- **Jest** – Birim test altyapısı  
- **class-validator & class-transformer** – DTO doğrulama  

---

# 💰 3. Komisyon Kuralları (Business Rules)

### 📌 Temel Kural
Toplam hizmet bedelinin:
- **%50’si ajansa**
- **%50’si danışmanlara** gider

### 📌 Senaryo 1 – Aynı danışman
Listeleme danışmanı = Satış danışmanı ise: payın %50'si gider


### 📌 Senaryo 2 – Farklı danışmanlar
Her biri agent payının yarısını alır:


Bu kurallar tamamen proje içinde uygulanmış ve servis katmanında doğrulanmıştır.

---

# 🗂 4. Klasör Yapısı

src/
│── app.module.ts
│── main.ts
│
├── common/
│ └── enums/
│ └── transaction-stage.enum.ts
│
├── transactions/
│ ├── dtos/
│ │ └── create-transaction.dto.ts
│ ├── schemas/
│ │ └── transaction.schema.ts
│ ├── transactions.service.ts
│ └── transactions.controller.ts


---

# 🚀 5. Kurulum (Installation)

# 6. Endpoints

### 1. Create Transaction

POST /transactions

Yeni bir işlem (transaction) oluşturur.

Request Body
```json
{
  "propertyId": "12345",
  "listingAgentId": "agent1",
  "sellingAgentId": "agent2",
  "totalServiceFee": 2500,
  "amount": 1250
}
```

Response
```json
{
  "id": "6402aa...123",
  "propertyId": "...",
  "stage": "AGREEMENT"
}
```

### 2. Update Transaction Stage

PATCH /transactions/:id

Bir transaction’ın aşamasını (stage) günceller.

Request Body
```json
{
  "stage": "TITLE_DEED"
}
```

### 3. List All Transactions

GET /transactions

Tüm transaction kayıtlarını döner.

### 4. Get Commission Breakdown

GET /transactions/:id/commission

Belirli bir transaction için komisyon hesabını döner.

Example Response
```json
// ajans aynı ise
{
    "transactionId": "6938b8d8502e7c1be09414e8",
    "amount": 500,
    "agentCommission": 250,
    "listingAgent": {
        "agentId": "agent-1",
        "role": "listing_and_selling",
        "payout": 250
    }
}

// ajans aynı değilse
{
    "transactionId": "6938ac72381d9a1f4e5998c5",
    "amount": 1250,
    "agentCommission": 625,
    "listingAgent": {
        "agentId": "agent-1",
        "role": "listing",
        "payout": 312.5
    },
    "sellingAgent": {
        "agentId": "agent-2",
        "role": "selling",
        "payout": 312.5
    }
}
```

### 1) Bağımlılıkları yükleyin
```bash
npm install

PORT=3000
MONGO_URL=your_mongo_atlas_url_here

npm run start:dev
````