
// 判定ロジック: 指定された日付を過ぎているか？
export const isPastDate = (targetDate: Date): boolean => {
  const now = new Date();
  return now >= targetDate;
};

// 表示用ロジック: 日付を "2030年1月1日" の形式にする（おまけ）
export const formatDateJP = (date: Date): string => {
  return date.toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};