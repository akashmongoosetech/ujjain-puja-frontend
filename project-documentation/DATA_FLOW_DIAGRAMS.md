# Data Flow Diagrams (Mermaid)

## 1. Frontend Architecture

```mermaid
flowchart TD
    Browser[Browser] --> Index[index.html]
    Index --> Main[main.tsx]
    Main --> App[App.tsx + React Router]
    App --> Layout[Layout: Header + Footer]
    App --> Pages[Lazy Pages: Home, Puja, Blog, Kundli, Taxi, User, Admin]
    App --> Contexts[Contexts: App, SeoConfig, UserAuth, AdminAuth, DataStore]
    Pages --> Components[Components: Hero, Forms, Modals]
    Components --> API[apiClient.ts: fetch wrapper]
    API -->|HTTP + credentials| Backend[Backend API /api/v1]
    API -->|token read/write| LS[(localStorage / sessionStorage)]
    Contexts -->|auth state| Pages
```

## 2. Backend Architecture

```mermaid
flowchart TD
    Client[Client / Browser] --> LB[Load Balancer / Reverse Proxy]
    LB --> Server[server.js]
    Server --> DB[(MongoDB)]
    Server --> App[createApp() Express]
    App --> Middleware[helmet, cors, rate-limit, mongoSanitize, cookie-parser]
    Middleware --> Routes[Routes /api/v1/*]
    Routes --> Controllers[Controllers]
    Controllers --> Services[Services: payment, email, chat, seo, otp]
    Services --> Ext[External: Cashfree, SMTP, Gemini/OpenAI, Atlas Vector Search]
    App --> SEOE[SEO Endpoints: sitemap, robots, llms.txt, rss]
    App --> SPA[Serve frontend dist/ SPA fallback]
```

## 3. Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend (React)
    participant B as Backend (Express)
    participant DB as MongoDB

    U->>F: Enter credentials
    F->>B: POST /api/v1/auth/login (identifier, password)
    B->>DB: find User +passwordHash
    DB-->>B: user doc
    B->>B: bcrypt verify password
    B->>B: sign JWT {sub, role}
    B->>F: Set-Cookie poojan_token (httpOnly) + {token, user}
    F->>F: store token (cookie + localStorage)
    Note over F,B: Subsequent requests send Cookie: poojan_token
    F->>B: GET /api/v1/auth/me (cookie)
    B->>DB: find User by id
    DB-->>B: user
    B-->>F: {role, account}
```

## 4. Database Architecture

```mermaid
erDiagram
    User ||--o{ Booking : places
    User ||--o{ KundliRequest : requests
    User ||--o{ LocalTaxiBooking : books
    User ||--o{ LongDistanceCabBooking : books
    User ||--o{ Payment : pays
    Booking }o--|| Puja : for
    Booking }o--|| Pandit : assigned
    Booking }o--|| Payment : payment
    Puja }o--|| Category : belongs
    GalleryItem }o--|| GalleryCategory : categorized
    BlogComment }o--|| Blog : on
    BlogComment }o--|| User : by
    ChatSession ||--o{ ChatMessage : contains
    User ||--o{ ChatSession : owns
```

## 5. API Request Lifecycle

```mermaid
flowchart TD
    Req[HTTP Request] --> C1[helmet + cors]
    C1 --> C2[rate limit /api/]
    C2 --> C3[json + urlencoded + cookie-parser + mongoSanitize]
    C3 --> C4[raw-body capture for webhooks]
    C4 --> Routes[Route match /api/v1/*]
    Routes --> Auth[authenticate + authorize]
    Auth --> Validator[express-validator validateRequest]
    Validator --> Controller[Controller handler]
    Controller --> Service[Service business logic]
    Service --> DB[(MongoDB query)]
    DB --> Service
    Service --> Controller
    Controller --> Res[JSON response {success,data,message}]
    Res --> ErrorHandler[errorHandler: map errors]
    ErrorHandler --> Res
```

## 6. Payment Flow (Cashfree)

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant CF as Cashfree

    U->>F: Confirm booking (online mode)
    F->>B: POST /api/v1/payments/create-order (auth)
    B->>B: evaluatePaymentPolicy (requires online checkout)
    B->>CF: Create order (appId/secret)
    CF-->>B: orderId
    B-->>F: {orderId, amount, config}
    F->>CF: Cashfree Checkout (redirect/sdk)
    CF->>B: POST /api/v1/payments/webhook (HMAC verified)
    B->>B: Verify signature, mark Payment PAID
    B->>B: Update Booking paymentStatus=PAID, status
    B->>U: Payment success page / notification
```

## 7. Chatbot RAG Flow

```mermaid
flowchart TD
    U[User] -->|message| CM[POST /api/v1/chat/messages]
    CM --> ChatS[Chat Service]
    ChatS --> CK[ChatKnowledge: vector search Atlas]
    CK -->|embedding match| Context[Context docs]
    ChatS --> AI[Gemini/OpenAI Provider]
    Context --> AI
    AI -->|answer + sources| ChatS
    ChatS -->|save ChatMessage| DB[(MongoDB)]
    ChatS --> U
    subgraph Admin
    AS[POST /api/v1/chat/knowledge/sync] -->|sync| CK
    end
```

## 8. Deployment Architecture (Single-Origin)

```mermaid
flowchart TD
    User[User Browser] --> DNS[DNS: ujjayini-pooja.sosapient.in]
    DNS --> LB[Load Balancer / Edge]
    LB --> BE[Backend Node.js server]
    BE -->|/api, /uploads, /sitemap, /robots, /llms| API[API Routes]
    BE -->|static| Dist[frontend dist/ SPA]
    BE --> DB[(MongoDB Atlas)]
    BE --> CF[Cashfree Webhook]
    BE --> SMTP[SMTP Email]
    BE --> AI[Gemini/OpenAI]
```

## Notes

- Mermaid diagrams are documentation only; no code changes implied.
- All external service calls (Cashfree, SMTP, Gemini, MongoDB) are server-side.
