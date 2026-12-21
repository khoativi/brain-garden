import type { Category, Difficulty } from '../types/game';

export const vi = {
  home: 'Trang chủ', daily: 'Thử thách hằng ngày', progress: 'Thành tích',
  settings: 'Cài đặt', back: 'Quay lại', pause: 'Tạm dừng', help: 'Hướng dẫn',
  all: 'Tất cả', start: 'Bắt đầu chơi', close: 'Đóng', placeholder: 'Giao diện đang được chuẩn bị',
};
export const categoryLabels: Record<Category, string> = {
  memory: 'Trí nhớ', focus: 'Tập trung', logic: 'Logic', math: 'Tính toán',
  reaction: 'Phản xạ', spatial: 'Không gian',
};
export const difficultyLabels: Record<Difficulty, string> = { easy: 'Dễ', medium: 'Vừa', hard: 'Khó' };
