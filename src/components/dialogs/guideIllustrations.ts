export const mazeGuideIllustration = {
  columns: 9, rows: 6, player: { x: 2, y: 1 }, goal: { x: 8, y: 5 },
  // Static illustration used only in the guide popup.
  walls: [
    [0,2,2,2], [2,2,2,4], [0,4,1,4], [1,4,1,6],
    [3,0,3,1], [3,1,5,1], [5,0,5,2], [5,2,7,2],
    [3,2,3,3], [3,3,6,3], [4,4,4,6], [4,4,7,4],
    [7,1,7,2], [7,2,8,2], [8,2,8,4], [6,5,7,5], [7,5,7,6],
  ],
  trail: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 2, y: 1 }],
  plants: [{ x: 4, y: 0 }, { x: 0, y: 3 }, { x: 7, y: 3 }, { x: 5, y: 5 }],
};
