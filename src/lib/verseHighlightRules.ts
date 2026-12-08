/** Opening a link highlights its verse until playback moves to a different reference. */
export function shouldClearLinkHighlight(targetSurah: number, targetAyah: number, playingSurah: number | undefined, playingAyah: number | undefined, isPlaying: boolean): boolean {
  return isPlaying && playingSurah !== undefined && playingAyah !== undefined && (targetSurah !== playingSurah || targetAyah !== playingAyah);
}