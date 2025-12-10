Design Document
1. Amaç

Bu servis, bir emlak işlemi için komisyon hesaplamasını yapar.
Hesaplama, işlemde yer alan iki Agentaın aynı kişi olup olmamasına göre değişir.

2. Mimari Yaklaşım

Backend: NestJS

Veritabanı: MongoDB / Mongoose

Pattern: Service – Controller – Repository (Mongoose Model)

Mantık: Komisyon hesaplaması tamamen Service katmanında yapılır.

3. Veri Modeli

Transaction şunları içerir:

propertyId

listingAgentId

sellingAgentId

totalServiceFee

amount

stage

breakdown

Komisyon hesabında kullanılan alanlar:
listingAgentId, sellingAgentId, totalServiceFee.

4. Komisyon Hesaplama Mantığı
Durum 1 — Aynı Agenta
listingAgentId === sellingAgentId
komisyon = totalServiceFee * 0.50

Durum 2 — Farklı Agenta
komisyon = totalServiceFee * 0.50 * 0.25

5. API Akışı
Endpoint

GET /transactions/:id/commission

Akış

ID ile transaction çekilir.

Yoksa → 404 döner.

Service içinde komisyon hesaplanır.

JSON formatında cevap döner:

{
    "transactionId": "...",
    "amount": 500,
    "agentCommission": 250,
    "listingAgent": {
        "agentId": "agent-1",
        "role": "listing_and_selling",
        "payout": 250
    }
}

6. Test Yaklaşımı

Unit test: Service katmanında hesaplama fonksiyonları test edilir.

Scenario testleri:

Aynı Agenta → %50

Farklı Agenta → %50’nin %25’i

Transaction bulunamaz → hata

7. Geliştirme Notları

Kod tamamen test edilebilir şekilde yazılmıştır.

Hesaplama business logic’ten izole edilmiştir.