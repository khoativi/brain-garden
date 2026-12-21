import type { ComponentType } from 'preact';
import type { Category, Difficulty, GameId, GameViewProps, LayoutKind } from '../../types/game';

export interface GameMetadata {
  id: GameId;
  title: string;
  description: string;
  tip: string;
  category: Category;
  layout: LayoutKind;
  guide: readonly string[];
  difficulties: readonly Difficulty[];
  thumbnailSpriteId: string;
  atlases: readonly string[];
  hud: readonly string[];
  result: readonly string[];
  loadView: () => Promise<{ default: ComponentType<GameViewProps> }>;
}
const difficulties = ['easy', 'medium', 'hard'] as const;
export const games: readonly GameMetadata[] = [
  { id: 'memory-cards', tip: 'Ghi nhớ vị trí từng hình. Bạn có thể mở lại những thẻ đã thấy.', description: 'Tìm các cặp hình giống nhau.', title: 'Lật thẻ ghi nhớ', category: 'memory', layout: 'adaptive-grid', guide: ['Chạm để lật hai thẻ bài.', 'Ghi nhớ vị trí các hình.', 'Tìm đủ những cặp hình giống nhau.'], difficulties, thumbnailSpriteId: 'thumbnails/memory-cards', atlases: ['memory'], hud: ['Thời gian', 'Lượt lật', 'Số cặp'], result: ['Thời gian', 'Lượt lật', 'Số cặp'], loadView: () => import('../../games/memory-cards/View') },
  { id: 'position-memory', tip: 'Quan sát các ô sáng và ghi nhớ vị trí tương đối của chúng.', description: 'Ghi nhớ những ô được đánh dấu.', title: 'Nhớ vị trí', category: 'memory', layout: 'adaptive-grid', guide: ['Quan sát các ô được đánh dấu.', 'Ghi nhớ vị trí của chúng.', 'Chọn lại những ô đã ghi nhớ.'], difficulties, thumbnailSpriteId: 'thumbnails/position-memory', atlases: [], hud: ['Vòng', 'Số ô cần nhớ', 'Đúng/tổng'], result: ['Vòng đúng', 'Ô đúng', 'Tỷ lệ đúng', 'Lỗi'], loadView: () => import('../../games/position-memory/View') },
  { id: 'odd-one-out', tip: 'Quan sát hình dáng, màu sắc, hướng xoay và chi tiết nhỏ trên mỗi hình.', description: 'Phát hiện hình khác biệt.', title: 'Tìm hình khác biệt', category: 'focus', layout: 'adaptive-grid', guide: ['Quan sát kỹ các hình trong bảng.', 'Tìm hình khác về hình dạng, màu, hướng xoay hoặc chi tiết.', 'Chạm vào hình bạn đã tìm thấy.'], difficulties, thumbnailSpriteId: 'thumbnails/odd-one-out', atlases: ['memory'], hud: ['Câu', 'Đúng', 'Thời gian'], result: ['Đúng', 'Sai', 'Tỷ lệ đúng', 'Thời gian'], loadView: () => import('../../games/odd-one-out/View') },
  { id: 'number-order', tip: 'Quét toàn bộ bảng bằng mắt trước khi chọn số tiếp theo.', description: 'Chạm số theo thứ tự tăng dần.', title: 'Tìm số theo thứ tự', category: 'focus', layout: 'adaptive-grid', guide: ['Quan sát các số trong bảng.', 'Chạm số đang được HUD yêu cầu.', 'Tìm đủ các số theo bước tăng của level.'], difficulties, thumbnailSpriteId: 'thumbnails/number-order', atlases: [], hud: ['Số cần tìm', 'Tiến độ', 'Thời gian', 'Lỗi'], result: ['Thời gian', 'Lỗi', 'Đã tìm'], loadView: () => import('../../games/number-order/View') },
  { id: 'pattern', tip: 'Tìm nhóm hình lặp lại hoặc sự thay đổi giữa các số liên tiếp.', description: 'Khám phá quy luật trong dãy.', title: 'Tìm quy luật', category: 'logic', layout: 'question', guide: ['Quan sát dãy hình hoặc số.', 'Tìm quy luật thay đổi hoặc lặp lại.', 'Chọn phần tử tiếp theo trong dãy.'], difficulties, thumbnailSpriteId: 'thumbnails/pattern', atlases: [], hud: ['Câu', 'Đúng', 'Thời gian'], result: ['Đúng', 'Sai', 'Tỷ lệ đúng', 'Thời gian'], loadView: () => import('../../games/pattern/View') },
  { id: 'quick-math', tip: 'Tách số thành các phần nhỏ để dễ tính nhẩm.', description: 'Tính nhanh các phép tính.', title: 'Tính nhẩm nhanh', category: 'math', layout: 'question', guide: ['Đọc phép tính trên màn hình.', 'Tính nhẩm kết quả.', 'Chọn một trong bốn đáp án.'], difficulties, thumbnailSpriteId: 'thumbnails/quick-math', atlases: [], hud: ['Câu', 'Đúng', 'Thời gian'], result: ['Đúng', 'Sai', 'Tỷ lệ đúng', 'Thời gian', 'TB trả lời'], loadView: () => import('../../games/quick-math/View') },
  { id: 'reaction', tip: 'Hãy chờ và chỉ chạm vào mục tiêu khi nó xuất hiện.', description: 'Chạm mục tiêu khi xuất hiện.', title: 'Phản xạ nhanh', category: 'reaction', layout: 'free-stage', guide: ['Chờ mục tiêu xuất hiện.', 'Chạm ngay khi nhìn thấy mục tiêu.', 'Lặp lại cho các lượt tiếp theo.'], difficulties, thumbnailSpriteId: 'thumbnails/reaction', atlases: ['reaction'], hud: ['Lượt', 'Lần gần nhất', 'Trung bình', 'Sớm/trượt'], result: ['Lượt hợp lệ', 'Bỏ lỡ', 'Chạm sớm', 'Nhanh nhất', 'Trung bình'], loadView: () => import('../../games/reaction/View') },
  { id: 'maze', tip: 'Quan sát đường đi từ nhân vật đến ngôi sao. Dùng phím mũi tên hoặc các nút điều khiển.', description: 'Tìm đường đưa nhân vật đến đích.', title: 'Tìm đường mê cung', category: 'spatial', layout: 'fixed-ratio', guide: ['Điều khiển nhân vật di chuyển trong mê cung.', 'Tránh các vật cản và tường.', 'Đến ngôi sao để hoàn thành thử thách.'], difficulties, thumbnailSpriteId: 'thumbnails/maze', atlases: ['maze'], hud: ['Thời gian', 'Bước'], result: ['Thời gian', 'Bước'], loadView: () => import('../../games/maze/View') },
];
export function getGame(id: string) { return games.find(game => game.id === id); }

export { getGameContract } from './contracts';
