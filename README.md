<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/brand/logo-dark.svg">
    <img src="public/brand/logo.svg" alt="Logo BrainGarden" width="300">
  </picture>

  <h1>BrainGarden</h1>
  <p><strong>Sân chơi trí tuệ dành cho cả gia đình.</strong></p>
  <p>Mỗi ngày một chút, trí não thêm khỏe.</p>
  <p>MVP 1.1 · 8 trò chơi · 80 cấp độ · Thử thách mỗi ngày</p>
  <p>Khám phá những trò chơi trí tuệ vui nhộn, vừa sức và miễn phí ngay trên trình duyệt, không cần đăng nhập.</p>

  <img src="https://img.shields.io/badge/Preact-10-673AB8?logo=preact&logoColor=white" alt="Preact 10">
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" alt="TypeScript 5">
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4">
  <img src="https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white" alt="Vite 7">
  <a href="https://github.com/khoativi/brain-garden/actions/workflows/deploy.yml"><img src="https://github.com/khoativi/brain-garden/actions/workflows/deploy.yml/badge.svg" alt="GitHub Pages deployment status"></a>

  <p><a href="#trải-nghiệm">Trải nghiệm</a> · <a href="#thư-viện-trò-chơi">Trò chơi</a> · <a href="#bắt-đầu-phát-triển">Cài đặt</a> · <a href="#github-pages">Triển khai</a></p>
</div>

## Giới thiệu

BrainGarden là website trò chơi trí tuệ dành cho mọi lứa tuổi. Người chơi có thể lựa chọn các thử thách về trí nhớ, khả năng tập trung, logic, tính toán, phản xạ và tư duy không gian theo nhịp riêng.

- Miễn phí và không cần tài khoản.
- 8 mini game với tổng cộng 80 level có thể lựa chọn trực tiếp.
- Bàn chơi, câu hỏi và vị trí mục tiêu thay đổi qua các lượt chơi tự do.
- Mỗi ngày có 5 thử thách được tạo theo seed cố định.
- Giao diện responsive trên desktop, tablet và mobile, hỗ trợ chuột, cảm ứng và bàn phím phù hợp từng game.
- Có âm thanh, nhạc nền, hiệu ứng tương tác và cài đặt hỗ trợ giảm chuyển động.
- Thành tích, lịch sử và cài đặt được lưu trên trình duyệt.

## Trải nghiệm

Từ Trang chủ, chọn **Chơi ngay** để bắt đầu hoặc **Chơi tiếp** để quay lại trò gần nhất. Có thể chọn riêng một game trong thư viện, xem hướng dẫn và chọn level. Màn Thành tích hiển thị tiến độ hôm nay, thống kê luyện tập và chi tiết các thử thách đã hoàn thành.

Workflow GitHub Pages đã được chuẩn bị. Có thể theo dõi quá trình triển khai trong [GitHub Actions](https://github.com/khoativi/brain-garden/actions/workflows/deploy.yml). Địa chỉ trực tuyến sẽ được xác nhận sau khi deploy thành công. Có thể trải nghiệm ngay tại máy cá nhân theo [hướng dẫn cài đặt](#bắt-đầu-phát-triển).

### UI design preview

Các hình dưới đây là ảnh thiết kế tham chiếu được lưu trong thư mục `screenshots/`, chưa phải screenshot của bản triển khai thực tế. Bố cục hiện tại đã gộp Daily Challenge vào màn Thành tích và điều chỉnh một số chi tiết giao diện.

<table>
  <tr>
    <td width="50%" align="center"><img src="screenshots/S01.webp" alt="Thiết kế Trang chủ BrainGarden" width="100%"><br><strong>Trang chủ</strong></td>
    <td width="50%" align="center"><img src="screenshots/S02.webp" alt="Thiết kế thử thách hằng ngày" width="100%"><br><strong>Daily Challenge</strong></td>
  </tr>
  <tr>
    <td align="center"><img src="screenshots/G01.webp" alt="Thiết kế gameplay lật thẻ ghi nhớ" width="100%"><br><strong>Gameplay</strong></td>
    <td align="center"><img src="screenshots/S03.webp" alt="Thiết kế màn Thành tích" width="100%"><br><strong>Progress</strong></td>
  </tr>
</table>

<div align="center">
  <img src="screenshots/R01.webp" alt="Thiết kế responsive BrainGarden trên desktop và mobile" width="85%">
  <p><strong>Responsive trên nhiều thiết bị</strong></p>
</div>

## Thư viện trò chơi

| Trò chơi | Nhóm kỹ năng | Cách chơi | Level |
| --- | --- | --- | ---: |
| **G01 · Lật thẻ ghi nhớ** | Trí nhớ | Lật và ghép những cặp thẻ có hình giống nhau. | 10 |
| **G02 · Nhớ vị trí** | Trí nhớ | Quan sát các ô được đánh dấu rồi chọn lại đúng vị trí. | 10 |
| **G03 · Tìm hình khác biệt** | Tập trung | Tìm hình duy nhất khác về màu, hình dạng, góc xoay hoặc chi tiết. | 10 |
| **G04 · Tìm số theo thứ tự** | Tập trung | Chạm các số theo thứ tự và bước tăng của level. | 10 |
| **G05 · Tìm quy luật** | Logic | Khám phá quy luật của chuỗi số, hình dạng, màu sắc hoặc ký hiệu. | 10 |
| **G06 · Tính nhẩm nhanh** | Tính toán | Chọn đáp án đúng cho phép tính một hoặc nhiều bước. | 10 |
| **G07 · Phản xạ nhanh** | Phản xạ | Chờ và chạm mục tiêu ngay khi xuất hiện. | 10 |
| **G08 · Tìm đường mê cung** | Không gian | Điều khiển nhân vật qua mê cung để đến đích. | 10 |

Mỗi trò chơi có ba nhóm độ khó, với cấu hình riêng cho từng level.

| Difficulty | Level |
| --- | --- |
| Easy — Dễ | 1–3 |
| Medium — Vừa | 4–6 |
| Hard — Khó | 7–10 |

Tất cả level đều có thể chọn ngay. Độ khó của phiên chơi được giữ cố định từ khi bắt đầu đến khi kết thúc.

## Tính năng nổi bật

| Tính năng | Trải nghiệm |
| --- | --- |
| Instant Play | Bắt đầu ngay với game đầu tiên hoặc quay lại trò chơi gần nhất. |
| Level Progression | 10 level mỗi game, tiếp tục level cao hơn khi người chơi lựa chọn. |
| Procedural Generation | Tạo bàn chơi, bộ câu hỏi và mê cung theo cấu hình game. |
| Seeded Randomization | Seed mới cho lượt chơi tự do, chống lặp nội dung gần đây và tái tạo thử thách cố định theo seed. |
| Daily Challenge | 5 game khác nhau mỗi ngày, theo dõi tiến độ trong màn Thành tích. |
| Random Play | Engine hỗ trợ chế độ ngẫu nhiên và chuyển game ngẫu nhiên tiếp theo; Trang chủ hiện ưu tiên Chơi ngay và Chơi tiếp. |
| Personal Records | Kỷ lục được so sánh theo đúng game, level, mode, phiên bản luật và cấu hình gameplay. |
| Progress Tracking | Xem chuỗi ngày luyện tập, biểu đồ, kỹ năng, level và thông số từng lượt hoàn thành. |
| Responsive Game Shell | Cùng giao diện gameplay thích ứng với chiều rộng và chiều cao khả dụng trên từng thiết bị. |
| Sprite Atlas | Artwork được quản lý trong các atlas có manifest, tải theo nhóm cần thiết. |
| Sound Effects & Background Music | Âm thanh và nhạc nền tùy chỉnh độc lập, phản hồi theo game event. |
| Local-first Storage | Game có thể chơi ngay, dữ liệu kết quả và cài đặt được lưu trên thiết bị. |

## Công nghệ sử dụng

| Công nghệ | Vai trò |
| --- | --- |
| Preact | Component UI, hooks và rendering nhẹ. |
| TypeScript | Type-safe game rules, session state, metadata và contracts. |
| Vite | Development server, lazy-loaded modules và production build. |
| Tailwind CSS | Design tokens, styling và responsive layout. |
| wouter-preact | Điều hướng SPA giữa Trang chủ, Thành tích và gameplay. |
| @preact/signals | Shared state, cài đặt và dữ liệu thành tích phản ứng. |
| Howler.js | Quản lý âm thanh, nhạc nền và âm lượng. |
| Sharp | Đóng gói sprite artwork thành atlas WebP và JSON manifest. |
| Dexie.js / IndexedDB | Lưu kết quả phiên chơi, kỷ lục, thử thách và cài đặt trên thiết bị. |
| Nunito Variable | Font được cài đặt cùng dự án, hỗ trợ tiếng Việt. |
| ESLint, typescript-eslint | Kiểm tra chất lượng mã nguồn và dependency của hooks. |

## Kiến trúc

BrainGarden tách game engine và rules khỏi phần trình bày. Game Registry cung cấp metadata và hợp đồng của từng game, còn các controller sở hữu trạng thái riêng của phiên chơi.

```mermaid
flowchart TD
    App["Application Shell"] --> Registry["Game Registry"]
    App --> Daily["Daily Challenge Engine"]
    App --> Play["Game Route"]
    Registry --> Play
    Daily --> Registry
    Daily --> Engine["Core Game Engine"]
    Play --> Shell["Game Shell"]
    Play --> Engine
    Play --> Controllers["Game Controllers"]
    Registry --> Views["Game Views"]
    Controllers --> Generators["Game Generators"]
    Controllers --> Engine
    Shell --> Views
    Views --> Controllers
    Views --> Layouts["Responsive Layouts"]
    Views --> Sprites["Sprite System"]
    Engine --> Audio["Audio Service"]
    Engine --> Storage["Storage Repository"]
    Daily --> Storage
    Storage --> DB[("IndexedDB")]
```

### Cấu trúc dự án

```text
assets-source/          # Brand, sprite, background và audio nguồn
public/assets/          # Asset runtime đã đóng gói
scripts/                # Sprite và brand asset pipelines
src/
├── app/                # App Shell, routing và Settings
├── pages/              # Home, Progress và Play
├── components/
│   ├── dialogs/        # Game Guide, Result, Pause, chi tiết thành tích
│   ├── sprite/         # Sprite component và atlas loader
│   └── ui/             # Component và design primitives
├── core/
│   ├── game-engine/    # Session, timer, random, events
│   ├── game-registry/  # Metadata, game contracts và controller registry
│   ├── game-shell/     # HUD, stage và controls
│   ├── layouts/        # Responsive game layouts
│   ├── daily/          # Daily Challenge Engine
│   ├── progress/       # Tổng hợp các lượt luyện tập
│   ├── records/        # So sánh kỷ lục
│   ├── audio/          # Audio Service
│   ├── settings/       # Cài đặt và khôi phục trạng thái
│   └── storage/        # Dexie schema và repositories
├── games/              # 8 game: config, generator, rules, controller, view
├── styles/             # Tailwind, tokens và effects
└── i18n/               # Nhãn giao diện tiếng Việt
screenshots/            # Ảnh thiết kế giới thiệu dự án
```

Cấu hình 10 level của từng trò chơi nằm trong `src/games/<gameId>/config.ts`; game engine và các quy tắc seed được tổ chức trong `src/core/game-engine/`.

## Bắt đầu phát triển

### Yêu cầu môi trường

- Node.js 24 LTS (khuyến nghị, tương thích với các công cụ hiện tại).
- npm.
- Git nếu tải mã nguồn từ repository.

### Cài đặt

Clone repository bằng SSH (cần thiết lập SSH key trên GitHub).

```bash
git clone git@github.com:khoativi/brain-garden.git brain-garden
cd brain-garden
npm ci
```

Nếu đã có thư mục mã nguồn, chỉ cần chạy `npm ci` trong thư mục đó.

### Chạy development server

```bash
npm run dev
```

Mở địa chỉ mà Vite hiển thị trên terminal, mặc định thường là [http://localhost:5173](http://localhost:5173).

Môi trường development không yêu cầu credential. Để tạo metadata theo URL production, sao chép file cấu hình mẫu:

```bash
cp .env.example .env.local
```

| Biến | Ý nghĩa |
| --- | --- |
| `VITE_SITE_URL` | URL HTTPS production thực tế, bao gồm subpath nếu có. |
| `VITE_BASE_PATH` | Base path, mặc định suy ra từ URL hoặc dùng `/` khi chưa có URL. |
| `VITE_REPOSITORY_URL` | URL công khai của repository, nếu đã xác định. |
| `VITE_REQUIRE_SITE_URL` | Đặt `true` để build deployment bắt buộc có URL production. |

Các biến `VITE_*` được public trong frontend bundle. Không đặt secret hoặc token vào các biến này.

## Lệnh phát triển

| Lệnh | Mục đích |
| --- | --- |
| `npm run dev` | Khởi động Vite development server. |
| `npm run lint` | Kiểm tra ESLint, bao gồm hooks và promises. |
| `npm run lint:fix` | Tự sửa các lỗi ESLint có thể sửa. |
| `npm run typecheck` | Kiểm tra TypeScript mà không sinh output. |
| `npm run build` | Tạo production bundle tại `dist/`. |
| `npm run preview` | Preview production bundle sau khi build thành công. |
| `npm run check` | Chạy lần lượt lint, typecheck và production build. |
| `npm run assets:sprites` | Tạo lại sprite atlas và manifest. |
| `npm run assets:brand` | Tạo logo, favicon, application icons và Open Graph image. |

### Brand assets

Logo vector và layout Open Graph gốc nằm trong [assets-source/brand](assets-source/brand). Script Sharp tái tạo phiên bản logo cho nền sáng/tối, các icon và [ảnh chia sẻ 1200 × 630](public/og-image.png) từ SVG đã chuyển chữ thành path và artwork hiện có. Các asset được đưa vào `public/` để Vite phục vụ ở đúng base path.

## GitHub Pages

Workflow [.github/workflows/deploy.yml](.github/workflows/deploy.yml) dùng GitHub Actions và cơ chế Pages artifact deployment chính thức.

1. Tại GitHub Repository, mở **Settings → Pages → Build and deployment → Source → GitHub Actions** để bật nguồn triển khai.
2. Push mã nguồn lên branch chính (`main` mặc định). Nếu repository sử dụng branch khác, điều chỉnh trigger workflow theo branch chính thực tế.
3. Workflow sử dụng Node.js 24 LTS, `npm ci`, lint, typecheck, tạo brand assets và build. Action Configure Pages cung cấp URL production và base path tự động.
4. Sau khi build thành công, artifact `dist/` được upload và job deploy riêng triển khai lên GitHub Pages.
5. Địa chỉ website xuất hiện tại Settings → Pages và trong deployment environment `github-pages`. Có thể chạy lại workflow thủ công từ tab Actions.

User site sử dụng base path `/`, còn project site sử dụng subpath của repository. Với build local đã cấu hình URL, canonical, Open Graph, Twitter Card, JSON-LD, robots.txt và sitemap.xml được sinh theo URL đó. Nếu chưa đặt URL, build local vẫn thành công với robots noindex và không sinh canonical hoặc sitemap chứa địa chỉ giả. Workflow deployment yêu cầu URL thực tế.

Dự án dùng Hash Routing nhất quán, ví dụ `/#/progress` và `/#/play/memory-cards?level=1`. Query parameters nằm trong hash, nên reload hoặc truy cập trực tiếp vẫn phục vụ trang index trên GitHub Pages. Sitemap chỉ liệt kê URL trang chủ, còn robots.txt dưới repository subpath không kiểm soát toàn bộ hostname.

Tham khảo [hướng dẫn GitHub Pages với custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Quyền riêng tư và dữ liệu

- Người chơi không cần tài khoản hoặc cung cấp thông tin cá nhân.
- Kết quả, lịch sử, kỷ lục, Daily Challenge và cài đặt được lưu trên thiết bị bằng IndexedDB. Một số thông tin hỗ trợ chơi lại được lưu trong localStorage.
- Dữ liệu dùng chung trong cùng trình duyệt, không tự đồng bộ giữa các thiết bị.
- Xóa dữ liệu website hoặc browser storage có thể làm mất lịch sử và cài đặt.
- Mã nguồn hiện tại không tích hợp analytics, quảng cáo hoặc dịch vụ tracking. Website không sử dụng backend riêng để lưu hồ sơ người chơi.

## Roadmap

**MVP 1.1** đã triển khai thư viện 8 trò chơi, 80 level, seeded gameplay, Daily Challenge, cài đặt và lưu dữ liệu cục bộ.

Các hướng phát triển dự kiến:

- [ ] Mở rộng thư viện mini game.
- [ ] Tiếp tục cải thiện độ khó và khả năng chơi lại.
- [ ] Adaptive Difficulty tùy chọn.
- [ ] PWA và Offline Mode.
- [ ] Hỗ trợ đa ngôn ngữ.
- [ ] Cải thiện accessibility.

## License

Repository hiện chưa có file LICENSE xác định điều khoản sử dụng và phân phối.
