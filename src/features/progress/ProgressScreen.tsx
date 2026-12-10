import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { Screen } from '@/components/Screen';
import { useProgress } from '@/app/providers/ProgressProvider';
import { GAME_MODE_META } from '@/features/games/gameModes';
import { MASTERED_THRESHOLD, topicKey } from '@/lib/game-engine';
import type { GameMode, Topic } from '@/types';

const TOPICS: Topic[] = [
  'flags',
  'capitals',
  'continents',
  'location',
  'clues',
  'facts',
  'shapes',
  'reasoning',
];

function modeLabel(mode: GameMode | 'daily' | 'country' | 'speedrun', t: TFunction): string {
  if (mode === 'daily') return t('progress.modeDaily');
  if (mode === 'country') return t('progress.modeCountry');
  if (mode === 'speedrun') return t('progress.modeSpeedrun');
  const meta = GAME_MODE_META.find((m) => m.mode === mode);
  return meta ? t(`games.modes.${meta.mode}.title`, meta.title) : mode;
}

/** S10 Progress — topic strengths, what to practise, recent activity (PRD §13). */
export function ProgressScreen() {
  const { t } = useTranslation();
  const { masteryFor, stats, progressByKey } = useProgress();
  const topicLabel = (topic: Topic): string => t(`progress.topics.${topic}`);

  const topics = TOPICS.map((topic) => ({ topic, mastery: masteryFor(topicKey(topic)) }));
  const played = topics.filter((t) => progressByKey.has(topicKey(t.topic)));
  const practise = played
    .filter((t) => t.mastery < MASTERED_THRESHOLD)
    .sort((a, b) => a.mastery - b.mastery);

  return (
    <Screen title={t('progress.title')} subtitle={t('progress.subtitle')}>
      {played.length === 0 ? (
        <p className="empty-state">{t('progress.empty')}</p>
      ) : (
        <>
          <h2 className="section-heading">{t('progress.topicStrengths')}</h2>
          <ul className="continent-progress">
            {topics.map((item) => (
              <li key={item.topic} className="continent-progress__row">
                <div className="continent-progress__head">
                  <span>{topicLabel(item.topic)}</span>
                  <span className="continent-progress__count">
                    {item.mastery >= MASTERED_THRESHOLD
                      ? t('progress.mastered')
                      : `${Math.round(item.mastery)}%`}
                  </span>
                </div>
                <div className="mini-bar">
                  <div className="mini-bar__fill" style={{ width: `${Math.round(item.mastery)}%` }} />
                </div>
              </li>
            ))}
          </ul>

          {practise.length > 0 ? (
            <>
              <h2 className="section-heading">{t('progress.practiseNext')}</h2>
              <div className="filter-row">
                {practise.slice(0, 3).map((item) => (
                  <span key={item.topic} className="chip">
                    {topicLabel(item.topic)}
                  </span>
                ))}
              </div>
            </>
          ) : null}

          {stats.recentActivity.length > 0 ? (
            <>
              <h2 className="section-heading">{t('progress.recentActivity')}</h2>
              <ul className="continent-progress">
                {stats.recentActivity.map((a, i) => (
                  <li key={`${a.at}-${i}`} className="continent-progress__row">
                    <div className="continent-progress__head">
                      <span>{modeLabel(a.mode, t)}</span>
                      <span className="continent-progress__count">
                        {a.correct} / {a.total}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </>
      )}
    </Screen>
  );
}
