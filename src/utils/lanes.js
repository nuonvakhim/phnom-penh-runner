import { LANE_COUNT, LANE_WIDTH } from '../config/constants.js';

export const MIDDLE_LANE = (LANE_COUNT - 1) / 2;

/** Sideways position of a lane's centre; lane 0 is on the left. */
export const laneX = (lane) => (lane - MIDDLE_LANE) * LANE_WIDTH;
