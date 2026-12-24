import assert from 'node:assert/strict';
import {
  CITY_STATE_SCHEMA,
  CITY_STATE_VERSION,
  REPO_NEWCOMER_DAYS,
  cityReferenceTimestamp,
  classifyBuildingWear,
  constructionScaffoldPlan,
  projectCityTime,
  repositoryAgeDays,
  resolveCitySeason,
  seasonPalette,
  visitSeasonDefaults
} from '../assets/city-time.js';

const cityState = {
  schema: CITY_STATE_SCHEMA,
  version: CITY_STATE_VERSION,
  last_sap_flow: '2026-06-30T12:00:00Z',
  season: { value: 'autumn', inputs: { reference_date: '2026-06-30' } }
};
const reference = cityReferenceTimestamp(cityState);

assert.equal(new Date(reference).toISOString(), '2026-06-30T12:00:00.000Z');
assert.equal(classifyBuildingWear({ pushed:'2026-06-01' }, reference).state, 'recent');
assert.equal(classifyBuildingWear({ pushed:'2026-01-01' }, reference).state, 'faded');
assert.equal(classifyBuildingWear({ pushed:'2024-01-01' }, reference).state, 'mossed');
assert.equal(classifyBuildingWear({}, reference).state, 'mossed');
assert.equal(projectCityTime({ pushed:'2026-06-01', archived:true }, cityState).archived, true);
assert.equal(projectCityTime({ pushed:'2026-06-01' }, cityState, [], { wear:'mossed', archived:true }).state, 'mossed');
assert.equal(REPO_NEWCOMER_DAYS, 90);
assert.equal(repositoryAgeDays({ created:'2026-04-02' }, reference), 89);
assert.equal(repositoryAgeDays({ created:'2026-04-01' }, reference), 90);
assert.equal(repositoryAgeDays({ created:'2026-03-31' }, reference), 91);
assert.equal(projectCityTime({ created:'2026-04-02', pushed:'2026-06-01' }, cityState).newcomer, true);
assert.equal(projectCityTime({ created:'2026-04-01', pushed:'2026-06-01' }, cityState).newcomer, false);
assert.equal(projectCityTime({ created:'2026-03-31', pushed:'2026-06-01' }, cityState).newcomer, false);
assert.equal(projectCityTime({ created:'2026-04-02', pushed:'2026-06-01', archived:true }, cityState).newcomer, false);
const scaffoldMin = constructionScaffoldPlan({ width:2, height:2, depth:2 });
const scaffoldCurrent = constructionScaffoldPlan({ width:7, height:8, depth:7 });
const scaffoldMax = constructionScaffoldPlan({ width:40, height:40, depth:40, kind:'mansion' });
const scaffoldLow = constructionScaffoldPlan({ width:7, height:8, depth:7, lowEnd:true });
assert.equal(scaffoldMin.enabled, true);
assert.equal(scaffoldMin.parts, 8);
assert.equal(scaffoldCurrent.draws, 1);
assert.equal(scaffoldMax.sideX, 33.02);
assert.ok(scaffoldMin.frontClearance > 0 && scaffoldCurrent.frontClearance > 0 && scaffoldMax.frontClearance > 0);
assert.ok(scaffoldLow.parts < scaffoldCurrent.parts);
assert.deepEqual(constructionScaffoldPlan({ newcomer:false }), {
  enabled:false, poles:0, rails:0, decks:0, parts:0, draws:0, colliders:0,
});
assert.equal(resolveCitySeason(cityState), 'autumn');
assert.equal(resolveCitySeason(cityState, 'winter'), 'winter');
assert.equal(resolveCitySeason({}), 'summer');
assert.notDeepEqual(seasonPalette('spring'), seasonPalette('winter'));

const seasons = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer',
  'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'];
for (const [month, season] of seasons.entries()) {
  for (const date of [new Date(2028, month, 1), new Date(2028, month + 1, 0, 23, 59, 59)]) {
    assert.deepEqual(visitSeasonDefaults(date), { season, weather: season === 'winter' ? 'snow' : 'clear', christmasWeek: false });
  }
}
const christmas = new Date(2026, 11, 25);
assert.deepEqual(visitSeasonDefaults(christmas, 'unknown'), { season: 'winter', weather: 'snow', christmasWeek: true });
assert.deepEqual(visitSeasonDefaults(christmas, 'spring'), { season: 'spring', weather: 'clear', christmasWeek: true });
for (const year of [2026, 2027, 2028]) {
  for (const day of [20, 21, 24, 25, 27, 28]) {
    for (const hour of [0, 23]) {
      const local = new Date(year, 11, day, hour, hour ? 59 : 0, hour ? 59 : 0);
      assert.equal(visitSeasonDefaults(local).christmasWeek, day >= 21 && day <= 27);
    }
  }
}
assert.equal(visitSeasonDefaults(new Date(2026, 6, 24), 'winter').christmasWeek, false);
assert.equal(resolveCitySeason(cityState), 'autumn', 'the activity season is independent of the calendar');

console.log('ALL GREEN - city time wear, ruin, newcomer, and season fixtures');
