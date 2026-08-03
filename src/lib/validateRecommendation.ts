import type { Gender, Position, Recommendation } from '@/types';
import { findChampion, getChampionsByPosition } from './champions';

const POSITIONS: Position[] = ['탑', '정글', '미드', '원딜', '서포터'];

function isValidPosition(value: string): value is Position {
  return (POSITIONS as string[]).includes(value);
}

const FEMALE_KEYWORDS = ['여자', '여성', '여캐', 'female', 'girl', 'woman'];
const MALE_KEYWORDS = ['남자', '남성', '남캐', 'male', 'boy', 'man'];
const NEUTRAL_KEYWORDS = ['상관없', '무관', '아무나', '둘 다', '둘다', '상관 없'];

/** 자유 입력 텍스트에서 성별 선호를 감지한다. 모호하거나 언급이 없으면 null */
export function detectGenderPreference(freeText: string): Gender | null {
  const text = freeText.toLowerCase();
  if (!text.trim()) return null;
  if (NEUTRAL_KEYWORDS.some((k) => text.includes(k))) return null;

  const hasFemale = FEMALE_KEYWORDS.some((k) => text.includes(k));
  const hasMale = MALE_KEYWORDS.some((k) => text.includes(k));

  if (hasFemale && !hasMale) return '여성';
  if (hasMale && !hasFemale) return '남성';
  return null;
}

/**
 * AI가 champion.positions에 없는 라인으로 챔피언을 잘못 배치하거나, 존재하지 않는
 * 챔피언을 만들어내거나, 사용자가 명시한 성별 선호를 무시하는 경우를 서버에서
 * 검증해 조건에 맞는 같은 라인의 다른 챔피언으로 교체한다.
 */
export function validateRecommendation(
  rec: Recommendation,
  genderPreference: Gender | null = null
): Recommendation {
  const sections = [rec.primaryPosition, rec.secondaryPosition].filter(isValidPosition);

  const isValidPick = (champName: string, position: Position) => {
    const data = findChampion(champName);
    if (!data?.positions.includes(position)) return false;
    if (genderPreference && data.gender !== genderPreference) return false;
    return true;
  };

  const used = new Set<string>();
  for (const position of sections) {
    for (const champ of rec.champions[position] ?? []) {
      if (isValidPick(champ.name, position)) used.add(champ.name);
    }
  }

  for (const position of sections) {
    const list = rec.champions[position] ?? [];
    for (let i = 0; i < list.length; i++) {
      const champ = list[i];
      if (isValidPick(champ.name, position)) continue;

      const pool = getChampionsByPosition(position);
      const substitute =
        pool.find((c) => !used.has(c.name) && (!genderPreference || c.gender === genderPreference)) ??
        pool.find((c) => !used.has(c.name)); // 성별 조건까지 만족하는 후보가 없으면 라인만이라도 맞춘다
      if (!substitute) continue;

      used.add(substitute.name);
      list[i] = {
        name: substitute.name,
        koreanName: substitute.koreanName,
        imageId: substitute.imageId,
        riotClass: substitute.riotClass,
        riotSubClass: substitute.riotSubClass,
        reason: `${substitute.koreanName}은(는) ${position} 포지션에서 안정적으로 활약할 수 있는 챔피언이에요.`,
      };
    }
  }

  return rec;
}
