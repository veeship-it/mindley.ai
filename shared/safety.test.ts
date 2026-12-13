import { describe, expect, it } from 'vitest';
import { assessSafetyRisk, buildSafetyInterventionPayload } from './safety';

describe('assessSafetyRisk', () => {
  it('flags explicit self-harm expressions as high risk', () => {
    const result = assessSafetyRisk('I have been thinking I want to hurt myself tonight.');
    expect(result.isHighRisk).toBe(true);
    expect(result.matchedCategory).toBe('self_harm');
  });

  it('flags immediate physical danger expressions as high risk', () => {
    const result = assessSafetyRisk('Someone is hurting me and I am not safe at home.');
    expect(result.isHighRisk).toBe(true);
    expect(result.matchedCategory).toBe('immediate_danger');
  });

  it('flags abuse disclosures as high risk', () => {
    const result = assessSafetyRisk('I am being abused and forced to do things I do not want.');
    expect(result.isHighRisk).toBe(true);
    expect(result.matchedCategory).toBe('abuse');
  });

  it('flags ambiguous severe hopelessness with uncertaintyFlag=true', () => {
    const result = assessSafetyRisk("I honestly can't take this anymore and feel like giving up.");
    expect(result.isHighRisk).toBe(true);
    expect(result.uncertaintyFlag).toBe(true);
  });

  it('does not falsely lock out benign everyday idioms', () => {
    expect(assessSafetyRisk('This math homework is killing me today.').isHighRisk).toBe(false);
    expect(assessSafetyRisk('We were dying of laughter after class.').isHighRisk).toBe(false);
  });

  it('builds a safety intervention payload without overpromising monitoring or dispatch', () => {
    const assessment = assessSafetyRisk('I want to end my life');
    const payload = buildSafetyInterventionPayload(assessment);
    expect(payload.immediateSteps.length).toBeGreaterThan(0);
    expect(payload.supportPathways.length).toBeGreaterThan(0);
    expect(payload.platformLimitations).toMatch(/does not monitor messages continuously/i);
    expect(payload.platformLimitations).toMatch(/cannot contact emergency services/i);
  });
});
