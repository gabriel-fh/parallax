import { Dimensions } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export const COLUMNS = 2;
export const COLUMN_GAP = 14;
export const ROW_GAP = 28;
export const HORIZONTAL_PADDING = 20;

export const CAST_SIZE =
  (SCREEN_WIDTH - HORIZONTAL_PADDING * 2 - COLUMN_GAP * (COLUMNS - 1)) / COLUMNS;
export const IMAGE_HEIGHT = Math.round(CAST_SIZE * 1.5);

const NAME_LINE_HEIGHT = 18;
const ROLE_LINE_HEIGHT = 16;
export const CELL_HEIGHT = IMAGE_HEIGHT + 10 + NAME_LINE_HEIGHT + 2 + ROLE_LINE_HEIGHT * 2;

export const SCROLL_THROTTLE_PX = 120;
export const VIEWPORT_BUFFER = SCREEN_HEIGHT * 0.8;

export const SCREEN_HEIGHT_PX = SCREEN_HEIGHT;
