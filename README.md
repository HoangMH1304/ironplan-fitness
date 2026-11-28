# IRONPLAN — Gym, Cardio & Bodyweight Planner (iOS PWA)

Ứng dụng lập kế hoạch và ghi chép tập gym tối ưu cho nam giới trên **iOS PWA** (Add to Home Screen — chạy fullscreen, hỗ trợ Offline trong phòng gym), host miễn phí trên **GitHub Pages** và đồng bộ đa thiết bị (iPhone ↔ Web PC) qua **Google Sign-In + Firebase Firestore**.

## Tính năng chính

- **Định hướng mục tiêu & Loại hình đa dạng:** Chuyển đổi linh hoạt giữa **Tăng cơ / Tăng cân**, **Giảm mỡ / Giảm cân**, **Giữ dáng / Sức bền** cùng 3 chế độ **Gym**, **Cardio**, **Bodyweight**.
- **6 Bộ Giáo án Xoay vòng Linh hoạt (Không ép thứ cố định):**
  - *Push / Pull / Legs (PPL)*, *Upper / Lower + Cardio*, *Full Body + HIIT Cut*, *Bro Split 5 nhóm cơ*, *Bodyweight / Calisthenics*, và *Cardio & Đốt mỡ Sức bền*.
  - Tùy chỉnh Set, thời gian nghỉ, thứ tự bài, thêm/xóa bài hoặc **Đổi bài nhanh (Quick Swap)** khi máy bận.
- **Kho 67 bài tập & Bản đồ cơ thể Nam SVG:** Tên bài tập tiếng Anh chuẩn phòng gym kèm phụ đề tiếng Việt, bản đồ cơ mặt trước/sau và 3 lưu ý kỹ thuật chuẩn (*Form Cues*).
- **Chế độ Tập trực tiếp (Active Workout) tối ưu 1 tay:** Hiển thị mức tạ lần trước, nút tăng/giảm nhanh `±2.5 kg`, loại set (`W` / `1` / `D`), **Auto Rest Timer** với chuông Web Audio offline, và tự động phát hiện kỷ lục **PR (1RM Epley)**.
- **Tiến độ & Đồng bộ Đám mây:** Lịch tập tháng, biểu đồ Volume 6 tuần, biểu đồ 1RM, nhật ký cân nặng cơ thể, Backup/Restore JSON và **Google Sign-In + Firebase Firestore 2-way Sync**.

## Chạy trên máy tính (Local Dev)

```bash
npm install
npm run dev
```

*(Sao chép `.env.example` thành `.env.local` và điền thông số Firebase — xem chi tiết tại [FIREBASE_SETUP.md](./FIREBASE_SETUP.md).)*

## Deploy lên GitHub Pages

1. Tạo một repository mới trên GitHub (ví dụ `ironplan-fitness`), sau đó đẩy mã nguồn lên nhánh `main`:
   ```bash
   git remote add origin https://github.com/<USERNAME>/ironplan-fitness.git
   git push -u origin main
   ```
2. Vào **Settings → Pages** → ở mục **Source**, chọn **GitHub Actions**.
3. Vào **Settings → Secrets and variables → Actions → New repository secret**, thêm 6 biến Firebase (`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`).
4. Vào **Firebase Console → Authentication → Settings → Authorized domains**, thêm `<USERNAME>.github.io`.
5. Chạy lại workflow **Deploy IRONPLAN to GitHub Pages** (hoặc push một commit mới) → mở link `https://<USERNAME>.github.io/ironplan-fitness/` bằng **Safari trên iPhone** → bấm **Chia sẻ → Thêm vào MH chính (Add to Home Screen)**.
