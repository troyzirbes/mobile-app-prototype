import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { demoUser, mockProfiles } from '../data/mockData.ts';
import {
  commonGroundHobbies,
  filterProfilesForTrack,
  isMutualMatch,
  matchesText,
  overlapScore,
  partnerChoice,
  planMatches,
  profileStyles,
  rankCommonGround,
  sharesGround,
} from './matching.ts';

describe('isMutualMatch', () => {
  it('requires both ages and both identities to fit', () => {
    const visible = mockProfiles.filter((profile) => isMutualMatch(demoUser, profile));
    assert.deepEqual(
      visible.map((profile) => profile.id).sort(),
      [
        'adrian-cole',
        'andre-brooks',
        'ben-okonkwo',
        'caleb-moss',
        'chris-lang',
        'dev-malhotra',
        'elliot-ward',
        'felix-navarro',
        'hiro-tanaka',
        'jonah-reed',
        'jordan-hale',
        'kai-mendes',
        'luca-bianchi',
        'miles-grant',
        'nico-alvarez',
        'noa-kealoha',
        'omar-shah',
        'patrick-nguyen',
        'rafael-ortiz',
        'sam-ellis',
        'sean-murphy',
        'theo-park',
        'tomas-lindqvist',
        'wesley-cho',
      ],
    );
    assert.ok(mockProfiles.every((profile) => profile.age >= 21));
  });
});

describe('filterProfilesForTrack', () => {
  it('keeps explorers off local tracks and locals off the travel track', () => {
    const local = filterProfilesForTrack(
      mockProfiles,
      demoUser,
      'Common Ground',
      'All',
      null,
      1,
      [],
    );
    assert.equal(local.some((profile) => profile.isExplorer), false);
    const away = filterProfilesForTrack(
      mockProfiles,
      demoUser,
      'Location',
      'All',
      { startDate: '2027-05-02', endDate: '2027-05-10' },
      1,
      [],
    );
    assert.deepEqual(away.map((profile) => profile.id), ['ben-okonkwo', 'hiro-tanaka', 'sean-murphy']);
    const october = filterProfilesForTrack(
      mockProfiles,
      demoUser,
      'Location',
      'All',
      { startDate: '2026-10-17', endDate: '2026-10-20' },
      1,
      [],
    );
    assert.deepEqual(october.map((profile) => profile.id), ['rafael-ortiz', 'tomas-lindqvist']);
    const unset = filterProfilesForTrack(
      mockProfiles,
      demoUser,
      'Location',
      'All',
      null,
      1,
      [],
    );
    assert.equal(unset.length, 0);
  });

  it('filters aesthetic tags and scores shared interests', () => {
    const athletic = filterProfilesForTrack(
      mockProfiles,
      demoUser,
      'Aesthetic',
      'Athletic',
      null,
      1,
      [],
    );
    assert.ok(athletic.every((profile) => profileStyles(profile).includes('Athletic')));
    assert.ok(overlapScore(demoUser.interests, ['climbing', 'cooking']) > 0);
  });
});

describe('partnerChoice', () => {
  it('stays inside the option list', () => {
    const choice = partnerChoice('jordan-hale', 1, 3);
    assert.ok(choice >= 0 && choice < 3);
  });
});

describe('Common Ground', () => {
  const person = (id: string) => {
    const found = mockProfiles.find((profile) => profile.id === id);
    assert.ok(found, id);
    return found;
  };

  it('tags plans only with the hobbies people can pick', () => {
    for (const profile of mockProfiles) {
      for (const tag of profile.bountyTags) {
        assert.ok(commonGroundHobbies.includes(tag), `${profile.id}: ${tag}`);
      }
    }
  });

  it('matches a plan by meaning, not the exact word', () => {
    // "Gallery late, then a quiet bar" never says "museums".
    const andre = person('andre-brooks');
    assert.equal(planMatches(andre, 'museums'), true);
    // Jonah's hobby is museums, but his plan is climbing.
    const jonah = person('jonah-reed');
    assert.equal(jonah.interests.includes('climbing'), false);
    assert.equal(sharesGround(jonah, 'climbing'), true);
    assert.equal(sharesGround(jonah, 'cooking'), false);
  });

  it('searches typed words across bio, interests, and plans', () => {
    const chris = person('chris-lang');
    assert.equal(matchesText(chris, 'band'), true);
    assert.equal(matchesText(chris, '  '), true);
    assert.equal(matchesText(chris, 'sailing'), false);
  });
});

describe('rankCommonGround', () => {
  const locals = mockProfiles.filter((profile) => !profile.isExplorer);
  const hobbies = ['night markets', 'climbing', 'cooking'];

  it('ranks by hobbies shared, then a matching plan, then live now', () => {
    const ranked = rankCommonGround(locals, hobbies, '');
    assert.ok(ranked.length > 0);
    for (let index = 1; index < ranked.length; index += 1) {
      const before = ranked[index - 1];
      const after = ranked[index];
      assert.ok(before && after);
      const order = [before.shared.length - after.shared.length, Number(before.hasPlan) - Number(after.hasPlan), Number(before.isLive) - Number(after.isLive)];
      const first = order.find((difference) => difference !== 0) ?? 0;
      assert.ok(first >= 0, `${before.profile.id} before ${after.profile.id}`);
    }
    assert.ok(ranked.every((match) => match.shared.length > 0));
  });

  it('only shows a plan when it relates to a picked hobby', () => {
    const ranked = rankCommonGround(locals, ['museums'], '');
    const andre = ranked.find((match) => match.profile.id === 'andre-brooks');
    assert.equal(andre?.hasPlan, true);
    const theo = ranked.find((match) => match.profile.id === 'theo-park');
    assert.equal(theo?.hasPlan, false);
  });

  it('searches typed words alone when no hobby is picked', () => {
    const ranked = rankCommonGround(locals, [], 'gallery');
    assert.deepEqual(ranked.map((match) => match.profile.id).sort(), ['andre-brooks', 'jonah-reed']);
    assert.deepEqual(rankCommonGround(locals, [], '  '), []);
  });
});
