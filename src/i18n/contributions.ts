import type { Locale } from './config';

export const contributions = {
  en: {
    eyebrow: '08. contributions', heading: 'Code activity', intro: 'Yearly contribution activity across GitHub and GitLab.',
    loading: 'Loading contribution activity…', unavailable: 'Contribution activity is unavailable right now.', partial: 'Some sources are unavailable; available activity is shown.',
    range: 'Range', updated: 'Updated', combined: 'Combined daily activity', unavailableSource: 'unavailable',
  },
  ru: {
    eyebrow: '08. вклад', heading: 'Активность в коде', intro: 'Годовая активность на GitHub и GitLab.',
    loading: 'Загрузка активности…', unavailable: 'Данные об активности сейчас недоступны.', partial: 'Часть источников недоступна; показана доступная активность.',
    range: 'Период', updated: 'Обновлено', combined: 'Суммарная активность по дням', unavailableSource: 'недоступен',
  },
  zh: {
    eyebrow: '08. 贡献', heading: '代码活动', intro: 'GitHub 和 GitLab 的年度贡献活动。',
    loading: '正在加载贡献活动…', unavailable: '贡献活动暂时不可用。', partial: '部分来源不可用，已显示可用活动。',
    range: '日期范围', updated: '更新时间', combined: '合并后的每日活动', unavailableSource: '不可用',
  },
  ko: {
    eyebrow: '08. 기여', heading: '코드 활동', intro: 'GitHub과 GitLab의 연간 기여 활동입니다.',
    loading: '기여 활동을 불러오는 중…', unavailable: '현재 기여 활동을 불러올 수 없습니다.', partial: '일부 소스를 사용할 수 없어 이용 가능한 활동만 표시합니다.',
    range: '기간', updated: '업데이트', combined: '일별 통합 활동', unavailableSource: '사용 불가',
  },
  ja: {
    eyebrow: '08. コントリビューション', heading: 'コード活動', intro: 'GitHub と GitLab の年間コントリビューション活動。',
    loading: 'コントリビューション活動を読み込み中…', unavailable: '現在、コントリビューション活動を取得できません。', partial: '一部のソースを利用できないため、取得できた活動を表示しています。',
    range: '期間', updated: '更新', combined: '日別の統合活動', unavailableSource: '利用不可',
  },
  ar: {
    eyebrow: '08. المساهمات', heading: 'نشاط البرمجة', intro: 'نشاط المساهمات السنوي على GitHub وGitLab.',
    loading: 'جار تحميل نشاط المساهمات…', unavailable: 'نشاط المساهمات غير متاح حاليا.', partial: 'بعض المصادر غير متاحة؛ يظهر النشاط المتاح.',
    range: 'الفترة', updated: 'آخر تحديث', combined: 'النشاط اليومي المجمّع', unavailableSource: 'غير متاح',
  },
} as const;

export function getContributions(locale: Locale) {
  return contributions[locale] ?? contributions.en;
}
