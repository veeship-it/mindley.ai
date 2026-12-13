import type { WellnessActivity } from '../../shared/types';

export const WELLNESS_ACTIVITIES: WellnessActivity[] = [
  {
    id: 'box-breathing-slow',
    title: 'Soft 4-4-6 Breathing Cadence',
    category: 'breathing',
    categoryLabel: 'Guided Breathing',
    purpose:
      'Helps settle a racing mind or tight chest by lengthening your exhale without forcing deep breaths.',
    durationMinutes: 3,
    interactiveType: 'breathing-pacer',
    instructions: [
      'Sit or rest comfortably with your shoulders slightly dropped.',
      'Breathe in gently through your nose for 4 seconds.',
      'Pause softly for 4 seconds without straining.',
      'Exhale slowly through your mouth or nose for 6 seconds.',
      'Follow the visual pacer for a few cycles, stopping whenever you feel steady.',
    ],
    gentleNote:
      'If holding your breath feels uncomfortable, skip the pause and simply breathe in for 4 and out for 6.',
  },
  {
    id: 'grounding-54321',
    title: '5-4-3-2-1 Sensory Horizon',
    category: 'grounding',
    categoryLabel: 'Grounding',
    purpose:
      'Brings your attention back to the physical room around you when thoughts spiral or feel overwhelming.',
    durationMinutes: 4,
    interactiveType: 'grounding-54321',
    instructions: [
      'Look around and silently name 5 ordinary details you can see.',
      'Notice 4 physical textures you can touch (fabric, desk, floor under your feet).',
      'Listen for 3 distant or subtle sounds.',
      'Notice 2 scents or qualities of the air around you.',
      'Name 1 small steady thing you appreciate or recognise right now.',
    ],
    gentleNote:
      'You do not need to finish all five steps quickly; moving slowly is part of the reset.',
  },
  {
    id: 'self-compassion-letter',
    title: 'Words for a Tired Friend',
    category: 'self-compassion',
    categoryLabel: 'Self-Compassion',
    purpose:
      'Interrupts harsh self-criticism by shifting into the steadier tone you would use for someone you care about.',
    durationMinutes: 5,
    interactiveType: 'prompt-reflection',
    instructions: [
      'Bring to mind the situation you have been judging yourself hardest about today.',
      'Imagine a close friend or younger sister came to you carrying this exact feeling.',
      'Write two or three honest sentences acknowledging why it is understandable that she feels this way.',
      'Read those sentences back slowly as if they were offered to you.',
    ],
    gentleNote:
      'Self-compassion does not mean pretending everything is fine; it means dropping the extra weight of self-blame.',
  },
  {
    id: 'academic-work-untangle',
    title: 'Untangling Deadline Pressure',
    category: 'academic-work',
    categoryLabel: 'Academic & Work Pressure',
    purpose:
      'Separates what needs attention today from background expectations that are crowding your headspace.',
    durationMinutes: 5,
    interactiveType: 'prompt-reflection',
    instructions: [
      'List every task or expectation currently competing for your attention — without ranking them yet.',
      'Circle only one small action that takes 15 minutes or less.',
      'Identify one expectation that can safely wait until tomorrow or be simplified.',
      'Close the list once your next small step is chosen.',
    ],
    gentleNote:
      'Progress under pressure rarely comes from doing everything at once; it comes from lowering the barrier to starting gently.',
  },
  {
    id: 'evening-unclench',
    title: 'Quiet Shoulder & Jaw Unclench',
    category: 'rest',
    categoryLabel: 'Rest & Reset',
    purpose:
      'Releases everyday physical tension held in the jaw, neck, and hands after long screen or study hours.',
    durationMinutes: 3,
    interactiveType: 'guided-steps',
    instructions: [
      'Let your tongue rest gently away from the roof of your mouth and unclench your back teeth.',
      'Inhale and lift your shoulders slightly toward your ears for two seconds, then let them fall completely.',
      'Open your palms face-up on your lap or desk and wiggle your fingers slowly.',
      'Take one slow sip of water or look out toward the farthest point in your room to rest your eyes.',
    ],
    gentleNote:
      'A physical reset is not a cure, just a quiet signal to your body that this minute does not require bracing.',
  },
  {
    id: 'three-line-checkin',
    title: 'Three-Line Honest Page',
    category: 'journaling',
    categoryLabel: 'Short Journaling',
    purpose:
      'Clears mental clutter in under four minutes when a full journal entry feels like too much effort.',
    durationMinutes: 4,
    interactiveType: 'prompt-reflection',
    instructions: [
      'Line 1 — Right now, what feels loudest in my mind is…',
      'Line 2 — What I actually need most over the next hour is…',
      'Line 3 — One gentle boundary or permission I can give myself today is…',
    ],
    gentleNote:
      'Short fragments count just as much as long reflections.',
  },
  {
    id: 'boundary-clarity',
    title: 'Noticing What Is Mine to Carry',
    category: 'reflection',
    categoryLabel: 'Gentle Reflection',
    purpose:
      'Helps distinguish between your own needs and external expectations from family, peers, or social feeds.',
    durationMinutes: 5,
    interactiveType: 'guided-steps',
    instructions: [
      'Name one expectation you felt pressured to meet this week.',
      'Ask gently: did I choose this expectation for myself, or did I absorb it to keep others comfortable?',
      'Notice how your energy shifts when you separate your worth from meeting every external standard.',
      'Choose one small way to honour your own pace today.',
    ],
    gentleNote:
      'Noticing a pattern is already a form of clarity; you do not have to overhaul everything overnight.',
  },
];
