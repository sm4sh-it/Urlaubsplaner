import { getTripDayVacationCost, calculateTripVacationCost } from '../src/lib/tripUtils';
import { getProfileStatsForYear } from '../src/lib/profileUtils';
import {
  buildApiSummary,
  buildPackingApiData,
  buildUniqueProfileSlugs,
  filterProfiles,
  formatTripLocation,
  slugifyProfileName,
} from '../src/lib/apiSummary';
import { getTripTimeState } from '../src/lib/dateUtils';
import { formatCurrency, formatNumber } from '../src/lib/budgetUtils';
import type { Trip, Profile, CalendarEntry } from '../src/types';

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`❌ FAIL: ${message}`);
    process.exit(1);
  } else {
    console.log(`✅ PASS: ${message}`);
  }
}

const dummyProfile: Profile = {
  id: 'user-1',
  name: 'Max Mustermann',
  color: '#3b82f6',
  annualLeave: 30,
  remainingLeave: 5,
  additionalLeave: 0,
  remainingLeaveExpiryDate: '03-31',
  stateCode: 'NW',
  startYear: 2026,
  workingDays: '1,2,3,4,5', // Mo-Fr
};

console.log('--- TEST 1: Standard Fr-Mo Trip with Feierabend-Abreise (Start=NONE) ---');
// 2026-06-05 is Friday, 2026-06-08 is Monday
const tripFrMoFeierabend: Trip = {
  id: 'trip-1',
  title: 'Wochenendtrip',
  startDate: '2026-06-05', // Friday
  endDate: '2026-06-08',   // Monday
  duration: 4,
  profiles: [{ id: 'user-1' }],
  type: 'Urlaub',
  status: 'Gebucht',
  startDayType: 'NONE',    // Feierabend (0 Tage)
  endDayType: 'FULL',      // Montag voll (1 Tag)
  isHalfDay: false,
  createdAt: '2026-01-01',
  updatedAt: '2026-01-01',
};

// Friday: 0, Sa: 0, So: 0, Mo: 1 -> Total = 1.0
const cost1 = calculateTripVacationCost(tripFrMoFeierabend, dummyProfile);
assert(cost1 === 1.0, `Expected 1.0 days vacation for Fr(Feierabend)-Mo, got ${cost1}`);

console.log('\n--- TEST 2: Fr-Mo Trip with Halbtag Abreise (Start=HALF) ---');
const tripFrMoHalf: Trip = {
  ...tripFrMoFeierabend,
  id: 'trip-2',
  startDayType: 'HALF',
  endDayType: 'FULL',
};
// Friday: 0.5, Sa: 0, So: 0, Mo: 1.0 -> Total = 1.5
const cost2 = calculateTripVacationCost(tripFrMoHalf, dummyProfile);
assert(cost2 === 1.5, `Expected 1.5 days vacation for Fr(Half)-Mo, got ${cost2}`);

console.log('\n--- TEST 3: 4-Day Work Week (Mo-Do) with Do Feierabend ---');
const profile4Days: Profile = {
  ...dummyProfile,
  workingDays: '1,2,3,4', // Mo-Do
};
// Trip from Thursday (2026-06-04) to Monday (2026-06-08)
// Thursday: NONE (0), Friday: not a working day (0), Sat: 0, Sun: 0, Mon: working day (1) -> Total = 1.0
const tripDoMo: Trip = {
  ...tripFrMoFeierabend,
  id: 'trip-3',
  startDate: '2026-06-04', // Thursday
  endDate: '2026-06-08',   // Monday
  startDayType: 'NONE',
  endDayType: 'FULL',
};
const cost3 = calculateTripVacationCost(tripDoMo, profile4Days);
assert(cost3 === 1.0, `Expected 1.0 day for 4-day week Do(Feierabend)-Mo, got ${cost3}`);

console.log('\n--- TEST 4: 14-Day Workation (isHalfDay = true, secondaryType = "M") ---');
// 2026-06-01 (Mo) to 2026-06-14 (So) -> exactly 2 weeks = 10 workdays, 4 weekend days
const tripWorkation: Trip = {
  ...tripFrMoFeierabend,
  id: 'trip-4',
  startDate: '2026-06-01',
  endDate: '2026-06-14',
  title: 'Workation Teneriffa',
  startDayType: 'FULL',
  endDayType: 'FULL',
  isHalfDay: true,
  halfDayType: 'FIRST_HALF',
  secondaryType: 'M',
};
const cost4 = calculateTripVacationCost(tripWorkation, dummyProfile);
// 10 workdays * 0.5 = 5.0 vacation days
assert(cost4 === 5.0, `Expected 5.0 vacation days for 2-week workation, got ${cost4}`);

console.log('\n--- TEST 5: Illness Override (Krankheit auf Urlaubstag überschreibt Abzug) ---');
// Trip Mon 2026-06-01 to Wed 2026-06-03 (3 full days = 3 vacation days)
const tripWithSick: Trip = {
  ...tripFrMoFeierabend,
  id: 'trip-5',
  startDate: '2026-06-01',
  endDate: '2026-06-03',
  title: 'Sommerurlaub',
  startDayType: 'FULL',
  endDayType: 'FULL',
};
const entriesWithSick: CalendarEntry[] = [
  {
    id: 'entry-sick-1',
    profileId: 'user-1',
    date: '2026-06-02', // Tuesday: sick
    type: '3', // Krank
  },
];
const costWithoutSick = calculateTripVacationCost(tripWithSick, dummyProfile);
assert(costWithoutSick === 3.0, `Expected 3.0 days without sick entry, got ${costWithoutSick}`);

const costWithSick = calculateTripVacationCost(tripWithSick, dummyProfile, {}, undefined, entriesWithSick);
// Mo: 1, Di: 0 (krank), Mi: 1 -> Total = 2.0
assert(costWithSick === 2.0, `Expected 2.0 days with sick entry on Tuesday, got ${costWithSick}`);

console.log('\n--- TEST 6: Resturlaub / Profile Carry-over Integration with getProfileStatsForYear ---');
// Profile startYear 2025, annualLeave 30, remainingLeave 0
const profileMultiYear: Profile = {
  ...dummyProfile,
  startYear: 2025,
  annualLeave: 30,
  remainingLeave: 0,
};

// In 2025: Trip Fr-Mo where Friday is Feierabend (NONE). Sa/So off. Monday 1.0 day vacation.
// Cost = 1.0 day.
const trip2025: Trip = {
  ...tripFrMoFeierabend,
  id: 'trip-2025',
  startDate: '2025-06-06', // Friday
  endDate: '2025-06-09',   // Monday
  startDayType: 'NONE',
  endDayType: 'FULL',
};

// 2025 stats: available = 30, used = 1.0 -> Remaining for 2026 = 29.0!
// (If Friday wasn't NONE, it would have been 2.0 days used -> 28.0 remaining).
const stats2026 = getProfileStatsForYear(profileMultiYear, 2026, [], [], [trip2025]);
assert(stats2026 !== null, 'Stats for 2026 should not be null');
assert(stats2026!.remainingLeave === 29.0, `Expected 2026 remainingLeave to be 29.0, got ${stats2026?.remainingLeave}`);
assert(stats2026!.totalAvailable === 59.0, `Expected 2026 totalAvailable to be 59.0 (30 + 29), got ${stats2026?.totalAvailable}`);

console.log('\n--- TEST 7: Feierabend End Day (endDayType = "NONE") ---');
// Trip Mon 2026-06-01 to Wed 2026-06-03, where Wednesday returns in the early morning before work (NONE)
const tripReturnEarly: Trip = {
  ...tripFrMoFeierabend,
  id: 'trip-7',
  startDate: '2026-06-01',
  endDate: '2026-06-03',
  startDayType: 'FULL',
  endDayType: 'NONE', // 0 vacation days on Wednesday
};
const cost7 = calculateTripVacationCost(tripReturnEarly, dummyProfile);
// Mo: 1, Di: 1, Mi: 0 -> Total = 2.0
assert(cost7 === 2.0, `Expected 2.0 days for return before work, got ${cost7}`);

console.log('\n--- TEST 8: Illness Override inside Carry-over in getProfileStatsForYear ---');
// In 2025: 3-day trip (Mon-Wed), but Tuesday had sick entry
const trip2025Sick: Trip = {
  ...tripFrMoFeierabend,
  id: 'trip-2025-sick',
  startDate: '2025-06-02', // Monday
  endDate: '2025-06-04',   // Wednesday
  startDayType: 'FULL',
  endDayType: 'FULL',
};
const entries2025Sick: CalendarEntry[] = [
  {
    id: 'entry-sick-2025',
    profileId: 'user-1',
    date: '2025-06-03', // Tuesday sick
    type: '3',
  },
];
// 30 available - (3 days trip - 1 sick = 2 days used) = 28 carryover into 2026
const stats2026WithSick = getProfileStatsForYear(profileMultiYear, 2026, [], entries2025Sick, [trip2025Sick]);
assert(stats2026WithSick !== null, 'Stats should not be null');
assert(stats2026WithSick!.remainingLeave === 28.0, `Expected carryover 28.0, got ${stats2026WithSick?.remainingLeave}`);

const baseSummaryOptions = (includeTokens: string[] = []) => ({
  tripStatuses: ['Gebucht', 'In Planung'],
  tripTypes: ['Urlaub'],
  expiryWarningDays: null,
  include: new Set(includeTokens),
  limit: 5,
});

console.log('\n--- TEST 9: API Summary Carryover Warning BEFORE Expiry Date ---');
// 2026-02-02 (Mo) to 2026-02-03 (Di) = 2 workdays planned before 2026-03-31
const entries2DaysBeforeExpiry: CalendarEntry[] = [
  { id: 'e-1', profileId: 'user-1', date: '2026-02-02', type: 'U' },
  { id: 'e-2', profileId: 'user-1', date: '2026-02-03', type: 'U' },
];
const summaryBeforeExpiry = buildApiSummary({
  profiles: [dummyProfile],
  year: 2026,
  today: '2026-02-15',
  currentYear: 2026,
  timeZone: 'Europe/Berlin',
  overrides: [],
  entries: entries2DaysBeforeExpiry,
  trips: [],
  holidaysByState: { NW: {} },
  options: baseSummaryOptions(),
});
assert(summaryBeforeExpiry.carryover_total === 5, `Expected carryover_total 5, got ${summaryBeforeExpiry.carryover_total}`);
assert(summaryBeforeExpiry.carryover_at_risk === 3, `Expected carryover_at_risk 3, got ${summaryBeforeExpiry.carryover_at_risk}`);
assert(summaryBeforeExpiry.carryover_expired === 0, `Expected carryover_expired 0, got ${summaryBeforeExpiry.carryover_expired}`);
assert(summaryBeforeExpiry.carryover_warning_active === true, 'Expected carryover_warning_active to be true before expiry');
assert(summaryBeforeExpiry.leave_effective_total === 35, `Expected leave_effective_total 35, got ${summaryBeforeExpiry.leave_effective_total}`);
assert(summaryBeforeExpiry.leave_remaining === 33, `Expected leave_remaining 33, got ${summaryBeforeExpiry.leave_remaining}`);

console.log('\n--- TEST 10: API Summary Carryover Fully Covered BEFORE Expiry Date ---');
const entries5DaysBeforeExpiry: CalendarEntry[] = [
  { id: 'e-10', profileId: 'user-1', date: '2026-02-02', type: 'U' },
  { id: 'e-11', profileId: 'user-1', date: '2026-02-03', type: 'U' },
  { id: 'e-12', profileId: 'user-1', date: '2026-02-04', type: 'U' },
  { id: 'e-13', profileId: 'user-1', date: '2026-02-05', type: 'U' },
  { id: 'e-14', profileId: 'user-1', date: '2026-02-06', type: 'U' },
];
const summaryCovered = buildApiSummary({
  profiles: [dummyProfile],
  year: 2026,
  today: '2026-02-15',
  currentYear: 2026,
  timeZone: 'Europe/Berlin',
  overrides: [],
  entries: entries5DaysBeforeExpiry,
  trips: [],
  holidaysByState: { NW: {} },
  options: baseSummaryOptions(),
});
assert(summaryCovered.carryover_at_risk === 0, `Expected carryover_at_risk 0, got ${summaryCovered.carryover_at_risk}`);
assert(summaryCovered.carryover_warning_active === false, 'Expected carryover_warning_active false when covered');

console.log('\n--- TEST 11: API Summary Carryover AFTER Expiry Date ---');
const summaryAfterExpiry = buildApiSummary({
  profiles: [dummyProfile],
  year: 2026,
  today: '2026-06-15',
  currentYear: 2026,
  timeZone: 'Europe/Berlin',
  overrides: [],
  entries: entries2DaysBeforeExpiry,
  trips: [],
  holidaysByState: { NW: {} },
  options: baseSummaryOptions(),
});
assert(summaryAfterExpiry.carryover_at_risk === 0, `Expected carryover_at_risk 0 after expiry, got ${summaryAfterExpiry.carryover_at_risk}`);
assert(summaryAfterExpiry.carryover_expired === 3, `Expected carryover_expired 3 after expiry, got ${summaryAfterExpiry.carryover_expired}`);
assert(summaryAfterExpiry.carryover_warning_active === false, 'Expected carryover_warning_active false after expiry');
assert(summaryAfterExpiry.leave_effective_total === 32, `Expected leave_effective_total 32, got ${summaryAfterExpiry.leave_effective_total}`);
assert(summaryAfterExpiry.leave_remaining === 30, `Expected leave_remaining 30, got ${summaryAfterExpiry.leave_remaining}`);

console.log('\n--- TEST 12: Multi-Year Carryover Uses stats.remainingLeave (Not profile.remainingLeave) ---');
const summaryMultiYear = buildApiSummary({
  profiles: [profileMultiYear], // profile.remainingLeave === 0, startYear === 2025
  year: 2026,
  today: '2026-02-01',
  currentYear: 2026,
  timeZone: 'Europe/Berlin',
  overrides: [],
  entries: [],
  trips: [trip2025], // used 1 day in 2025 -> 29 carryover in 2026
  holidaysByState: { NW: {} },
  options: baseSummaryOptions(),
});
assert(summaryMultiYear.carryover_total === 29, `Expected carryover_total 29, got ${summaryMultiYear.carryover_total}`);
assert(summaryMultiYear.carryover_at_risk === 29, `Expected carryover_at_risk 29, got ${summaryMultiYear.carryover_at_risk}`);
assert(summaryMultiYear.carryover_warning_active === true, 'Expected carryover_warning_active true for calculated multi-year carryover');

console.log('\n--- TEST 13: Slugs, ALLE_FERIEN Filter, Active/Next Trip, Location Dedupe & Privacy Defaults ---');
const umlautProfile: Profile = {
  ...dummyProfile,
  id: 'user-juergen',
  name: 'Jürgen Müller',
};
const virtualProfile: Profile = {
  ...dummyProfile,
  id: 'ALLE_FERIEN',
  name: 'AlleFerien',
};
assert(slugifyProfileName('Jürgen Müller') === 'juergen_mueller', `Unexpected slug: ${slugifyProfileName('Jürgen Müller')}`);
const slugMap = buildUniqueProfileSlugs([umlautProfile, virtualProfile]);
assert(!slugMap.has('ALLE_FERIEN'), 'ALLE_FERIEN must not be included in slugMap');
assert(filterProfiles([umlautProfile, virtualProfile], slugMap, null).length === 1, 'ALLE_FERIEN must be stripped');
assert(filterProfiles([umlautProfile, virtualProfile], slugMap, 'juergen_mueller').length === 1, 'Slug filter should match Jürgen Müller');
assert(filterProfiles([umlautProfile, virtualProfile], slugMap, 'Jürgen Müller').length === 1, 'Name filter should match Jürgen Müller');
assert(
  formatTripLocation({ location: 'Palma de Mallorca, Spanien', country: 'Spanien' }) === 'Palma de Mallorca, Spanien',
  'Country suffix must not duplicate'
);

const activeTripNow: Trip = {
  ...tripFrMoFeierabend,
  id: 'trip-now',
  title: 'Aktiver Urlaub',
  startDate: '2026-07-01',
  endDate: '2026-07-10',
  profiles: [{ id: 'user-juergen' }],
  location: 'Palma de Mallorca, Spanien',
  country: 'Spanien',
  budget: 2000,
  cost: 1800,
};
const futureTripLater: Trip = {
  ...tripFrMoFeierabend,
  id: 'trip-later',
  title: 'Herbsturlaub',
  startDate: '2026-07-20',
  endDate: '2026-07-25',
  profiles: [{ id: 'user-juergen' }],
  location: 'Bozen',
  country: 'Italien',
  budget: 1500,
  cost: 1200,
};
const sickEntry2026: CalendarEntry[] = [
  { id: 'sick-2026-1', profileId: 'user-juergen', date: '2026-01-12', type: 'K' },
];
const summaryPrivacy = buildApiSummary({
  profiles: [umlautProfile, virtualProfile],
  year: 2026,
  today: '2026-07-05',
  currentYear: 2026,
  timeZone: 'Europe/Berlin',
  overrides: [],
  entries: sickEntry2026,
  trips: [activeTripNow, futureTripLater],
  holidaysByState: { NW: { '2026-10-03': 'Tag der Deutschen Einheit' } },
  options: baseSummaryOptions(),
});
assert(summaryPrivacy.profile_count === 1, `Expected 1 real profile, got ${summaryPrivacy.profile_count}`);
assert('juergen_mueller' in summaryPrivacy.by_profile, 'Expected by_profile.juergen_mueller key');
assert(summaryPrivacy.is_on_vacation === true, 'Expected is_on_vacation true');
assert(summaryPrivacy.current_trip_days_remaining === 5, `Expected current_trip_days_remaining 5, got ${summaryPrivacy.current_trip_days_remaining}`);
assert(summaryPrivacy.next_trip_title === 'Herbsturlaub', `Expected next_trip_title Herbsturlaub, got ${summaryPrivacy.next_trip_title}`);
assert(summaryPrivacy.next_trip_days_until === 15, `Expected next_trip_days_until 15, got ${summaryPrivacy.next_trip_days_until}`);
assert(summaryPrivacy.next_trip_location === 'Bozen, Italien', `Expected Bozen, Italien, got ${summaryPrivacy.next_trip_location}`);
assert(summaryPrivacy.sick_days === undefined, 'sick_days must be omitted by default');
assert(summaryPrivacy.next_trip_cost === undefined, 'next_trip_cost must be omitted by default');
assert(summaryPrivacy.next_trip_budget === undefined, 'next_trip_budget must be omitted by default');
assert(summaryPrivacy.upcoming_trips === undefined, 'upcoming_trips must be omitted by default');

console.log('\n--- TEST 14: Optional include=trips,vacations,stats,sick,costs ---');
// 2026-05-14 is Ascension Day (Christi Himmelfahrt, Thu); 2026-05-15 (Fri) is a bridge day
const bridgeEntry: CalendarEntry[] = [
  ...sickEntry2026,
  { id: 'bridge-1', profileId: 'user-juergen', date: '2026-05-15', type: 'U' },
];
const summaryIncluded = buildApiSummary({
  profiles: [umlautProfile],
  year: 2026,
  today: '2026-07-05',
  currentYear: 2026,
  timeZone: 'Europe/Berlin',
  overrides: [],
  entries: bridgeEntry,
  trips: [activeTripNow, futureTripLater],
  holidaysByState: {
    NW: {
      '2026-05-14': 'Christi Himmelfahrt',
      '2026-10-03': 'Tag der Deutschen Einheit',
    },
  },
  schoolVacationsByState: {
    NW: [{ start: '2026-07-20', end: '2026-09-01', name: 'Sommerferien', stateCode: 'NW' }],
  },
  options: baseSummaryOptions(['trips', 'vacations', 'stats', 'sick', 'costs']),
});
assert(summaryIncluded.sick_days === 1, `Expected sick_days 1, got ${summaryIncluded.sick_days}`);
assert(summaryIncluded.next_trip_budget === 1500, `Expected next_trip_budget 1500, got ${summaryIncluded.next_trip_budget}`);
assert(summaryIncluded.next_trip_cost === 1200, `Expected next_trip_cost 1200, got ${summaryIncluded.next_trip_cost}`);
assert(summaryIncluded.upcoming_trips?.length === 1, `Expected 1 upcoming trip, got ${summaryIncluded.upcoming_trips?.length}`);
assert(summaryIncluded.next_school_vacation?.name === 'Sommerferien', `Expected Sommerferien, got ${summaryIncluded.next_school_vacation?.name}`);
assert(summaryIncluded.by_profile.juergen_mueller.bridge_days_used === 1, `Expected bridge_days_used 1, got ${summaryIncluded.by_profile.juergen_mueller.bridge_days_used}`);
assert((summaryIncluded.by_profile.juergen_mueller.work_days_possible ?? 0) > 200, 'Expected work_days_possible > 200');
assert((summaryIncluded.by_profile.juergen_mueller.work_days_net ?? 0) < (summaryIncluded.by_profile.juergen_mueller.work_days_possible ?? 0), 'Expected work_days_net < work_days_possible');

console.log('\n--- TEST 15: Optional include=packing in API Summary ---');
assert(summaryPrivacy.next_trip_packing === undefined, 'next_trip_packing must be omitted by default');
const summaryPacking = buildApiSummary({
  profiles: [umlautProfile],
  year: 2026,
  today: '2026-07-05',
  currentYear: 2026,
  timeZone: 'Europe/Berlin',
  overrides: [],
  entries: [],
  trips: [activeTripNow, futureTripLater],
  holidaysByState: { NW: {} },
  packingByTripId: {
    [futureTripLater.id]: {
      id: 'pack-1',
      title: 'Packliste Herbsturlaub',
      total_items: 20,
      packed_items: 15,
      percent: 75,
      needs_purchase: 2,
      unassigned_shared: 1,
    },
  },
  options: baseSummaryOptions(['trips', 'packing']),
});
assert(summaryPacking.next_trip_packing?.id === 'pack-1', 'Expected next_trip_packing id pack-1');
assert(summaryPacking.next_trip_packing?.percent === 75, `Expected 75%, got ${summaryPacking.next_trip_packing?.percent}`);
assert(summaryPacking.by_profile.juergen_mueller.next_trip_packing?.unassigned_shared === 1, 'Expected profile next_trip_packing.unassigned_shared === 1');
assert(summaryPacking.upcoming_trips?.[0]?.packing?.packed_items === 15, 'Expected upcoming_trips[0].packing.packed_items === 15');

console.log('\n--- TEST 16: getTripTimeState (active / upcoming / past) ---');
const tsStart = getTripTimeState('2026-07-01', '2026-07-10', '2026-07-01');
assert(tsStart.state === 'active' && tsStart.label === 'Läuft gerade', `Expected active/Läuft gerade on start day, got ${JSON.stringify(tsStart)}`);
const tsMid = getTripTimeState('2026-07-01', '2026-07-10', '2026-07-05');
assert(tsMid.state === 'active' && tsMid.label === 'Läuft gerade', `Expected active/Läuft gerade mid-trip, got ${JSON.stringify(tsMid)}`);
const tsEnd = getTripTimeState('2026-07-01', '2026-07-10', '2026-07-10');
assert(tsEnd.state === 'active' && tsEnd.label === 'Läuft gerade', `Expected active/Läuft gerade on end day, got ${JSON.stringify(tsEnd)}`);
const tsSingle = getTripTimeState('2026-07-05', '2026-07-05', '2026-07-05');
assert(tsSingle.state === 'active' && tsSingle.label === 'Heute', `Expected active/Heute for single-day trip, got ${JSON.stringify(tsSingle)}`);
const tsTomorrow = getTripTimeState('2026-07-06', '2026-07-10', '2026-07-05');
assert(tsTomorrow.state === 'upcoming' && tsTomorrow.label === 'Morgen', `Expected upcoming/Morgen, got ${JSON.stringify(tsTomorrow)}`);
const ts5Days = getTripTimeState('2026-07-10', '2026-07-15', '2026-07-05');
assert(ts5Days.state === 'upcoming' && ts5Days.label === 'In 5 Tagen', `Expected upcoming/In 5 Tagen, got ${JSON.stringify(ts5Days)}`);
const ts2Months = getTripTimeState('2026-09-05', '2026-09-12', '2026-07-05');
assert(ts2Months.state === 'upcoming' && ts2Months.label === 'In 2 Monaten', `Expected upcoming/In 2 Monaten, got ${JSON.stringify(ts2Months)}`);
const tsPast = getTripTimeState('2026-06-01', '2026-06-10', '2026-07-05');
assert(tsPast.state === 'past' && tsPast.label === 'Vergangen', `Expected past/Vergangen, got ${JSON.stringify(tsPast)}`);

console.log('\n--- TEST 17: formatCurrency & formatNumber (de-DE Standard) ---');
assert(formatCurrency(1000) === '1.000,00 €', `Expected 1.000,00 €, got ${formatCurrency(1000)}`);
assert(formatCurrency(3600) === '3.600,00 €', `Expected 3.600,00 €, got ${formatCurrency(3600)}`);
assert(formatCurrency(12.5) === '12,50 €', `Expected 12,50 €, got ${formatCurrency(12.5)}`);
assert(formatCurrency(1234567.89) === '1.234.567,89 €', `Expected 1.234.567,89 €, got ${formatCurrency(1234567.89)}`);
assert(formatCurrency(-0) === '0,00 €', `Expected 0,00 € for -0, got ${formatCurrency(-0)}`);
assert(formatCurrency(null) === '0,00 €', `Expected 0,00 € for null, got ${formatCurrency(null)}`);
assert(formatCurrency(1000, 'USD') === '1.000,00 $', `Expected 1.000,00 $, got ${formatCurrency(1000, 'USD')}`);
assert(formatNumber(12.5, 1) === '12,5', `Expected 12,5, got ${formatNumber(12.5, 1)}`);
assert(formatNumber(2.5, 1, 0) === '2,5', `Expected 2,5, got ${formatNumber(2.5, 1, 0)}`);
assert(formatNumber(35, 1, 0) === '35', `Expected 35, got ${formatNumber(35, 1, 0)}`);

console.log('\n--- TEST 18: next_vacation_day_* (entries, Feierabend NONE, sick override, today) ---');
// Manual half-day entry on 2026-06-02 (Di) before future trip starting 2026-06-05 (Fr)
const summaryEntryBeforeTrip = buildApiSummary({
  profiles: [dummyProfile],
  year: 2026,
  today: '2026-06-01',
  currentYear: 2026,
  timeZone: 'Europe/Berlin',
  overrides: [],
  entries: [{ id: 'vd-e1', profileId: 'user-1', date: '2026-06-02', type: '2' }],
  trips: [tripFrMoFeierabend], // 2026-06-05 (Fr, NONE) .. 2026-06-08 (Mo, FULL)
  holidaysByState: { NW: {} },
  options: baseSummaryOptions(),
});
assert(summaryEntryBeforeTrip.next_trip_start === '2026-06-05', `Expected next_trip_start 2026-06-05, got ${summaryEntryBeforeTrip.next_trip_start}`);
assert(summaryEntryBeforeTrip.next_vacation_day_date === '2026-06-02', `Expected next_vacation_day_date 2026-06-02, got ${summaryEntryBeforeTrip.next_vacation_day_date}`);
assert(summaryEntryBeforeTrip.next_vacation_day_days_until === 1, `Expected 1 day until, got ${summaryEntryBeforeTrip.next_vacation_day_days_until}`);
assert(summaryEntryBeforeTrip.next_vacation_day_source === 'entry', `Expected source entry, got ${summaryEntryBeforeTrip.next_vacation_day_source}`);
assert(summaryEntryBeforeTrip.next_vacation_day_is_half === true, 'Expected is_half true for manual half-day entry');

// Trip starting Friday with startDayType=NONE skips Fr/Sa/So -> Monday 2026-06-08
const summaryFeierabendSkip = buildApiSummary({
  profiles: [dummyProfile],
  year: 2026,
  today: '2026-06-01',
  currentYear: 2026,
  timeZone: 'Europe/Berlin',
  overrides: [],
  entries: [],
  trips: [tripFrMoFeierabend],
  holidaysByState: { NW: {} },
  options: baseSummaryOptions(),
});
assert(summaryFeierabendSkip.next_trip_start === '2026-06-05', 'next_trip_start must stay Friday 2026-06-05');
assert(summaryFeierabendSkip.next_vacation_day_date === '2026-06-08', `Expected Monday 2026-06-08, got ${summaryFeierabendSkip.next_vacation_day_date}`);
assert(summaryFeierabendSkip.next_vacation_day_days_until === 7, `Expected 7 days until, got ${summaryFeierabendSkip.next_vacation_day_days_until}`);
assert(summaryFeierabendSkip.next_vacation_day_source === 'trip', `Expected source trip, got ${summaryFeierabendSkip.next_vacation_day_source}`);
assert(summaryFeierabendSkip.next_vacation_day_is_half === false, 'Expected is_half false');

// Trip day overridden by sick entry K is skipped to the next costing vacation day (Wed 2026-06-03)
const summarySickSkip = buildApiSummary({
  profiles: [dummyProfile],
  year: 2026,
  today: '2026-06-01',
  currentYear: 2026,
  timeZone: 'Europe/Berlin',
  overrides: [],
  entries: [{ id: 'vd-sick', profileId: 'user-1', date: '2026-06-02', type: 'K' }],
  trips: [{ ...tripWithSick, startDate: '2026-06-02', endDate: '2026-06-04' }],
  holidaysByState: { NW: {} },
  options: baseSummaryOptions(),
});
assert(summarySickSkip.next_vacation_day_date === '2026-06-03', `Expected 2026-06-03 after sick override, got ${summarySickSkip.next_vacation_day_date}`);

// Manual vacation day today gives days_until === 0
const summaryTodayVac = buildApiSummary({
  profiles: [dummyProfile],
  year: 2026,
  today: '2026-06-02',
  currentYear: 2026,
  timeZone: 'Europe/Berlin',
  overrides: [],
  entries: [{ id: 'vd-today', profileId: 'user-1', date: '2026-06-02', type: 'U' }],
  trips: [],
  holidaysByState: { NW: {} },
  options: baseSummaryOptions(),
});
assert(summaryTodayVac.next_vacation_day_days_until === 0, `Expected 0 days until today, got ${summaryTodayVac.next_vacation_day_days_until}`);
assert(summaryTodayVac.next_vacation_day_is_half === false, 'Expected full day today');

console.log('\n--- TEST 19: buildPackingApiData (remaining, purchase_items cap, personal my_*, standalone list) ---');
const manyPurchaseItems = Array.from({ length: 22 }, (_, i) => ({
  title: `Kauf ${String(i + 1).padStart(2, '0')}`,
  isPacked: false,
  needsPurchase: true,
  isShared: i === 0,
  assigneeId: i < 2 ? 'part-juergen' : 'part-other',
  order: i + 1,
}));
const tripPackingItems = [
  { title: 'Reisepass', isPacked: true, needsPurchase: false, isShared: false, assigneeId: 'part-juergen', order: 0 },
  { title: 'Schon gekauft & gepackt', isPacked: true, needsPurchase: true, isShared: false, assigneeId: 'part-juergen', order: 0 },
  ...manyPurchaseItems,
];
const packingData = buildPackingApiData(
  [
    {
      id: 'pack-trip',
      tripId: futureTripLater.id,
      title: 'Packliste Herbsturlaub',
      startDate: null,
      endDate: null,
      trip: {
        startDate: futureTripLater.startDate,
        endDate: futureTripLater.endDate,
        status: futureTripLater.status,
        profiles: [{ id: umlautProfile.id }],
      },
      participants: [
        { id: 'part-juergen', profileId: umlautProfile.id },
        { id: 'part-other', profileId: 'user-other' },
      ],
      items: tripPackingItems,
    },
    {
      id: 'pack-standalone',
      tripId: null,
      title: 'Wochenendtrip Tasche',
      startDate: '2026-07-10',
      endDate: '2026-07-12',
      trip: null,
      participants: [{ id: 'part-s-juergen', profileId: umlautProfile.id }],
      items: [
        { title: 'Zahnbürste', isPacked: true, needsPurchase: false, isShared: false, assigneeId: 'part-s-juergen', order: 1 },
        { title: 'Ladekabel', isPacked: false, needsPurchase: true, isShared: false, assigneeId: 'part-s-juergen', order: 2 },
      ],
    },
  ],
  '2026-07-05',
  new Set([umlautProfile.id])
);
const richPackingSummary = buildApiSummary({
  profiles: [umlautProfile],
  year: 2026,
  today: '2026-07-05',
  currentYear: 2026,
  timeZone: 'Europe/Berlin',
  overrides: [],
  entries: [],
  trips: [activeTripNow, futureTripLater],
  holidaysByState: { NW: {} },
  packingByTripId: packingData.packingByTripId,
  packingByTripIdAndProfile: packingData.packingByTripIdAndProfile,
  nextPackingList: packingData.nextPackingList,
  nextPackingListByProfile: packingData.nextPackingListByProfile,
  options: baseSummaryOptions(['trips', 'packing']),
});
assert(richPackingSummary.next_trip_packing?.id === 'pack-trip', 'Expected pack-trip as next_trip_packing');
assert(richPackingSummary.next_trip_packing?.remaining_items === 22, `Expected 22 remaining, got ${richPackingSummary.next_trip_packing?.remaining_items}`);
assert(richPackingSummary.next_trip_packing?.purchase_items.length === 20, `Expected purchase_items capped at 20, got ${richPackingSummary.next_trip_packing?.purchase_items.length}`);
assert(richPackingSummary.next_trip_packing?.purchase_items[0] === 'Kauf 01', `Expected Kauf 01 first, got ${richPackingSummary.next_trip_packing?.purchase_items[0]}`);
const myTripPack = richPackingSummary.by_profile.juergen_mueller.next_trip_packing;
assert(myTripPack?.my_total_items === 4, `Expected my_total_items 4, got ${myTripPack?.my_total_items}`);
assert(myTripPack?.my_packed_items === 2, `Expected my_packed_items 2, got ${myTripPack?.my_packed_items}`);
assert(myTripPack?.my_remaining_items === 2, `Expected my_remaining_items 2, got ${myTripPack?.my_remaining_items}`);
assert(myTripPack?.my_percent === 50, `Expected my_percent 50, got ${myTripPack?.my_percent}`);
assert(myTripPack?.my_needs_purchase === 3, `Expected my_needs_purchase 3, got ${myTripPack?.my_needs_purchase}`);
assert(myTripPack?.my_purchase_items.length === 2 && myTripPack.my_purchase_items[0] === 'Kauf 01', `Unexpected my_purchase_items: ${JSON.stringify(myTripPack?.my_purchase_items)}`);
assert(richPackingSummary.next_packing_list?.id === 'pack-standalone', 'Expected standalone list as next_packing_list');
assert(richPackingSummary.next_packing_list?.trip_id === null, 'Expected trip_id null on standalone list');
assert(richPackingSummary.next_packing_list?.days_until === 5, `Expected 5 days_until on standalone list, got ${richPackingSummary.next_packing_list?.days_until}`);
assert(richPackingSummary.next_packing_list?.is_active === false, 'Expected is_active false');
assert(richPackingSummary.by_profile.juergen_mueller.next_packing_list?.my_remaining_items === 1, 'Expected 1 remaining personal item on standalone list');
assert(summaryPrivacy.next_packing_list === undefined, 'next_packing_list must be omitted without include=packing');

console.log('\n--- TEST 20: Multi-profile next_vacation_day_* aggregation ---');
const profileTwo: Profile = { ...dummyProfile, id: 'user-2', name: 'Sarah Schmidt' };
const summaryMultiVacDay = buildApiSummary({
  profiles: [dummyProfile, profileTwo],
  year: 2026,
  today: '2026-06-01',
  currentYear: 2026,
  timeZone: 'Europe/Berlin',
  overrides: [],
  entries: [{ id: 'm-e1', profileId: 'user-1', date: '2026-06-08', type: '2' }],
  trips: [{ ...tripFrMoFeierabend, id: 'm-t1', profiles: [{ id: 'user-2' }] }], // Monday 2026-06-08 FULL
  holidaysByState: { NW: {} },
  options: baseSummaryOptions(),
});
assert(summaryMultiVacDay.next_vacation_day_date === '2026-06-08', `Expected 2026-06-08, got ${summaryMultiVacDay.next_vacation_day_date}`);
assert(summaryMultiVacDay.next_vacation_day_source === 'trip', `Expected trip to win tie, got ${summaryMultiVacDay.next_vacation_day_source}`);
assert(summaryMultiVacDay.next_vacation_day_is_half === false, 'Expected false when at least one profile has a full day');
assert(summaryMultiVacDay.next_vacation_day_profiles.length === 2, `Expected 2 tied profiles, got ${JSON.stringify(summaryMultiVacDay.next_vacation_day_profiles)}`);

console.log('\n🎉 ALL 20 TRIP, API SUMMARY & FORMAT TESTS PASSED PERFECTLY! 🎉\n');
