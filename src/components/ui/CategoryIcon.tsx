import { ArtIcon } from '../sprite/ArtIcon';
import type { Category } from '../../types/game';
import { Sprite } from '../sprite/Sprite';

const icons: Record<Category, string> = {
  memory: 'common/brand',
  focus: 'common/target',
  logic: 'common/puzzle',
  math: 'common/calculator',
  reaction: 'common/lightning',
  spatial: 'common/spatial',
};

export function CategoryIcon({ category, size = 17 }: { category: Category | 'all'; size?: number }) {
  return category === 'all'
    ? <ArtIcon name="grid" size={size} />
    : <Sprite spriteId={icons[category]} size={size + 4} />;
}
