import { assetUrl } from '../site';
import type { AudioSources } from './AudioService';

const audio = (file: string) => assetUrl(`assets/audio/${file}.wav`);
export const audioSources: AudioSources = {
  effects: {
    'ui.click': audio('click'), 'game.start': audio('start'), 'card.flip': audio('flip'),
    'game.correct': audio('correct'), 'game.wrong': audio('wrong'), 'game.match': audio('match'),
    'game.targetHit': audio('hit'), 'maze.move': audio('move'), 'maze.blocked': audio('blocked'),
    'game.finish': audio('finish'), 'game.record': audio('record'),
  },
  music: audio('garden-loop'),
};
