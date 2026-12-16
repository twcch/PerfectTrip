# PerfectTrip

線上訂房平台，旅客可以搜尋旅館、訂房、付款並與店家即時對話，店家可以管理房型、折扣與訂單，平台管理員則有獨立的後台。

前後端分離，前端為 Vue 3，後端為 Spring Boot，管理員後台由後端以 JSP 提供。

## 功能

**旅客**

- 依目的地、日期、人數與房間數搜尋旅館
- 瀏覽熱門、限時優惠與特色住宿推薦
- 查看旅館相簿、設施、房型與評論，並可留下評論
- 訂房並以信用卡付款（TapPay），未付款的訂單保留 30 分鐘
- 管理個人資料與訂房紀錄，與店家即時對話

**店家**

- 註冊與登入，編輯旅館資訊、照片與設施
- 管理房型與折扣
- 查看訂單、回覆客戶訊息

**平台管理員**

- 報告總覽：訂單、收入、客戶與房型銷售統計
- 查看訂單、客戶與商家列表
- 訊息中心

## 技術

| 部分 | 使用技術 |
| --- | --- |
| 前端 | Vue 3、Vite 8、Pinia、Vue Router、Element Plus、Axios、Sass |
| 後端 | Java 17、Spring Boot 3.3.2、Spring Data JPA、WebSocket、JSP |
| 資料庫 | MySQL |
| 快取與登入狀態 | Redis（Sentinel 模式） |
| 金流 | TapPay（sandbox） |

## 快速開始

### 1. 準備環境

- Node.js 20.19 以上，或 22.13 以上
- JDK 17
- MySQL
- Redis，需以 Sentinel 模式執行，master 名稱為 `redis-master`
- TapPay 測試帳號，測試付款時才會用到

Maven 不需另外安裝，專案已附 Maven Wrapper。

### 2. 準備資料庫

專案沒有附上 SQL，啟動時也不會自動建表，請先向專案成員取得 schema 與初始資料，並匯入 MySQL。

### 3. 設定後端

建立 `server/src/main/resources/db.properties`，填入自己的連線資訊：

```properties
db.url=jdbc:mysql://localhost:3306/perfect_trip_db?serverTimezone=Asia/Taipei&characterEncoding=utf-8
db.username=your_username
db.password=your_password

# Sentinel 節點，以逗號分隔。Redis 與 Sentinel 共用同一組密碼
redis.cluster.node=localhost:26379,localhost:26380,localhost:26381
redis.cluster.password=your_redis_password

payment.partner-key=your_tappay_partner_key
payment.merchant-id=your_tappay_merchant_id
```

此檔案含有密碼與金鑰，請勿 commit。

若要改用自己的 TapPay 帳號，前端的 App ID 與 App Key 也要一併更換，位置在 [OrderPay.vue](client/src/views/Order/components/OrderPay.vue) 的 `TPDirect.setupSDK`。

### 4. 啟動後端

```sh
cd server
sh mvnw spring-boot:run
```

Windows 請改用 `mvnw.cmd spring-boot:run`。

### 5. 啟動前端

另開一個終端機：

```sh
cd client
npm install
npm run dev
```

### 6. 開啟網站

| 入口 | 網址 |
| --- | --- |
| 旅客網站 | http://localhost:5173 |
| 店家入口 | http://localhost:5173/store |
| 管理員後台 | http://localhost:8080/login |

前端請維持使用 5173 port，後端的 CORS 只允許這個來源。

## 專案結構

```
PerfectTrip/
├── client/                 前端
│   └── src/
│       ├── apis/           後端 API 呼叫
│       ├── components/     共用元件（搜尋列、聊天室）
│       ├── router/         路由與頁面權限
│       ├── stores/         Pinia 狀態
│       ├── utils/          Axios 設定、TapPay SDK
│       └── views/          各頁面
└── server/                 後端
    └── src/main/
        ├── java/idv/tia201/g1/
        │   ├── chat/       聊天室與 WebSocket
        │   ├── core/       共用設定、登入驗證、攔截器
        │   ├── faq/        常見問答
        │   ├── image/      圖片上傳與讀取
        │   ├── member/     旅客、店家、管理員與評論
        │   ├── order/      訂單與付款
        │   ├── product/    房型、折扣與庫存
        │   ├── search/     搜尋與推薦
        │   └── statistics/ 後台統計
        ├── resources/      設定檔與 Lua script
        └── webapp/         管理員後台的 JSP 頁面
```

## API

多數 API 以相同格式回傳，值為 `null` 的欄位會省略：

```json
{
  "success": true,
  "data": {},
  "total": 10
}
```

失敗時 `success` 為 `false`，原因放在 `errorMsg`。

登入後會取得 token，有效時間為 1 小時，呼叫需要登入的 API 時請放在 header：

```
Authorization: Bearer <token>
```

| 路徑 | 用途 | 需要登入 |
| --- | --- | --- |
| `/api/users` | 旅客註冊、登入與資料 | 是，註冊與登入除外 |
| `/api/store` | 店家註冊、登入與資料 | 部分 |
| `/api/storeDetail` | 旅館介紹、照片與設施 | 否 |
| `/api/product` | 房型 | 是 |
| `/api/discount` | 折扣 | 是 |
| `/api/inventory` | 庫存 | 否 |
| `/api/search` | 搜尋旅館與可訂房型 | 否 |
| `/api/recommend` | 熱門、隨機與折扣推薦 | 否 |
| `/api/orders` | 訂單 | 是 |
| `/api/pay/{orderId}` | 付款 | 是 |
| `/api/reviews` | 評論 | 否 |
| `/api/chat` | 聊天室與歷史訊息 | 是 |
| `/api/image` | 上傳圖片，讀取請用 `/image/{id}` | 上傳時需要 |
| `/api/faq` | 常見問答 | 否 |
| `/api/statistics` | 後台統計 | 否 |

「需要登入」依 [WebConfig.java](server/src/main/java/idv/tia201/g1/core/config/WebConfig.java) 的攔截器設定整理，個別 API 可能另有身分檢查。

即時訊息使用 WebSocket，連線位置為 `ws://localhost:8080/chat?<token>`。

## 常用指令

| 目錄 | 指令 | 用途 |
| --- | --- | --- |
| `client` | `npm run dev` | 啟動開發伺服器 |
| `client` | `npm run build` | 打包到 `dist/` |
| `client` | `npm run lint` | 執行 ESLint 並自動修正 |
| `server` | `sh mvnw spring-boot:run` | 啟動後端 |
| `server` | `sh mvnw test` | 執行測試，需先啟動 MySQL 與 Redis |
| `server` | `sh mvnw clean package -DskipTests` | 打包成 WAR，略過測試 |

## 部署前需調整

目前的設定以本機開發為主，部署前請修改以下項目：

- 後端網址 `http://localhost:8080` 直接寫在前端多個檔案中，包含 [axiosInit.js](client/src/utils/axiosInit.js)、[ChatRoom.vue](client/src/components/ChatRoom.vue) 與數個頁面元件，請全域搜尋 `localhost:8080` 後替換
- 後端的 [Constants.java](server/src/main/java/idv/tia201/g1/core/utils/Constants.java) 與 [chat.jsp](server/src/main/webapp/views/chat.jsp) 也寫有本機網址
- CORS 允許的來源設定在 [WebConfig.java](server/src/main/java/idv/tia201/g1/core/config/WebConfig.java)
- TapPay 使用 sandbox 網址，設定在 [PaymentServiceImpl.java](server/src/main/java/idv/tia201/g1/order/service/impl/PaymentServiceImpl.java)

## 尚未完成

- 搜尋頁的進階篩選只有畫面，尚未套用到搜尋結果
- 建立訂單時尚未處理優惠券
- 店家管理中心的首頁與庫存管理頁尚未串接資料
- 前端會呼叫 `/api/fresh-token` 更新 token，但後端尚未提供此 API，token 過期後需重新登入
