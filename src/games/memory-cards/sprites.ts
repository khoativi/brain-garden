// IDs from the memory sprite atlas, shared by memory and odd-one-out.
export const memorySprites = [
  'apple', 'banana', 'cat-gray', 'cat', 'cherry', 'flower', 'fox',
  'grape', 'orange', 'pear', 'rabbit', 'star', 'watermelon',
] as const;
export type MemorySprite = typeof memorySprites[number];

export const objectLabels: Record<MemorySprite, string> = {
  apple: 'Táo', grape: 'Nho', banana: 'Chuối', orange: 'Cam', pear: 'Lê', watermelon: 'Dưa hấu',
  cat: 'Mèo vàng', 'cat-gray': 'Mèo xám', rabbit: 'Thỏ', fox: 'Cáo',
  cherry: 'Anh đào', flower: 'Hoa', star: 'Ngôi sao',
};
