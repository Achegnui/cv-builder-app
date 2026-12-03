const dayInMilliseconds = 24 * 60 * 60 * 1000;

export function getCvEditedLabel(updatedAt: string, now = new Date()): string {
  const updatedDate = new Date(updatedAt);
  if (Number.isNaN(updatedDate.getTime())) {
    return 'Edited recently';
  }

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const editedDay = new Date(
    updatedDate.getFullYear(),
    updatedDate.getMonth(),
    updatedDate.getDate(),
  ).getTime();
  const daysSinceEdit = Math.max(0, Math.floor((today - editedDay) / dayInMilliseconds));

  if (daysSinceEdit === 0) {
    return 'Edited today';
  }
  if (daysSinceEdit === 1) {
    return 'Edited yesterday';
  }
  if (daysSinceEdit < 7) {
    return `Edited ${daysSinceEdit} days ago`;
  }
  if (daysSinceEdit < 14) {
    return 'Edited last week';
  }
  return `Edited ${daysSinceEdit} days ago`;
}
