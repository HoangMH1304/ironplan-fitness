# Hướng dẫn kết nối Google Sign-In & Firebase Firestore (~3 phút)

IRONPLAN chạy theo kiến trúc **Offline-First + Firebase Cloud Sync**: dữ liệu tập luôn lưu tức thì vào IndexedDB trên máy, và tự động đồng bộ 2 chiều qua Cloud Firestore khi bạn đăng nhập Google (dùng chung mượt mà giữa **iPhone PWA** và **Web trên máy tính**).

## Bước 1: Tạo Firebase Project miễn phí
1. Truy cập https://console.firebase.google.com/ → **Add project** (ví dụ đặt tên `ironplan-fitness`).
2. Có thể tắt Google Analytics cho gọn → bấm **Create project**.

## Bước 2: Bật Google Sign-In (Authentication)
1. Vào menu trái: **Build → Authentication → Get started**.
2. Chọn tab **Sign-in method → Google → Enable** → chọn email hỗ trợ → **Save**.
3. Chọn tab **Settings → Authorized domains → Add domain**:
   - Đảm bảo có `localhost` (để test máy tính).
   - Thêm domain GitHub Pages của bạn (ví dụ: `<username>.github.io`).

## Bước 3: Bật Cloud Firestore & dán Security Rules
1. Vào menu trái: **Build → Firestore Database → Create database**.
2. Chọn location gần Việt Nam (vd: `asia-southeast1` — Singapore) → chọn **Start in production mode** → **Create**.
3. Vào tab **Rules**, dán nội dung từ file `firestore.rules` trong dự án:
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{userId}/{document=**} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
       }
     }
   }
   ```
4. Bấm **Publish**.

## Bước 4: Lấy Config dán vào Local & GitHub Pages
1. Vào biểu tượng bánh răng **Project Settings → General → Your apps → Add app (`</>` Web)** → đặt tên `ironplan-web` → **Register app**.
2. Copy 6 thông số `firebaseConfig`:
   - **Chạy trên máy tính:** Copy `.env.example` thành `.env.local` và điền 6 biến `VITE_FIREBASE_*`.
   - **Deploy lên GitHub Pages:** Vào repo GitHub → **Settings → Secrets and variables → Actions → New repository secret**, thêm đủ 6 biến `VITE_FIREBASE_*` (workflow `.github/workflows/deploy.yml` đã tự động nạp sẵn).
