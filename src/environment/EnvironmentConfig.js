/**
 * Every place Dara runs through, in order. To add one:
 *  1. Describe it in environments/ (see Riverside.js for all the fields).
 *  2. Add it to environments/index.js.
 *  3. Set `isBuilt` here. Places without it are skipped, so the previous one goes on.
 *
 * `from` is where the place starts, in metres. `music` is a tune in config/audio.js.
 */
export const ENVIRONMENTS = [
  { id: 'riverside', name: 'Phnom Penh Riverside', khmerName: 'មាត់ទន្លេ', from: 0, music: 'riverside', isBuilt: true },
  { id: 'centralMarket', name: 'Central Market', khmerName: 'ផ្សារធំថ្មី', from: 1000, music: 'centralMarket', isBuilt: true },
  { id: 'watPhnom', name: 'Wat Phnom', khmerName: 'វត្តភ្នំ', from: 2000, music: 'watPhnom', isBuilt: true },
  { id: 'kohPich', name: 'Koh Pich', khmerName: 'កោះពេជ្រ', from: 3000, music: 'kohPich', isBuilt: true },
  { id: 'angkor', name: 'Angkor Wat, Siem Reap', khmerName: 'អង្គរវត្ត', from: 4000, music: 'angkor', isBuilt: true },
  { id: 'kohRong', name: 'Koh Rong', khmerName: 'កោះរ៉ុង', from: 5000, music: 'kohRong', isBuilt: true },
];

/** All distances are in metres. */
export const ENVIRONMENT_TIMING = {
  /** Start preparing a place this long before it begins: 25 seconds at top speed. */
  loadAhead: 600,
  /** Free the previous place this far into the next one, when it is out of sight. */
  unloadBehind: 80,
  /** Light and sky change from this far before the border to this far after it. */
  blendBefore: 90,
  blendAfter: 40,
  /** After a failed download: distance before trying again, and tries in total. */
  retryAfter: 150,
  maxAttempts: 3,
};
