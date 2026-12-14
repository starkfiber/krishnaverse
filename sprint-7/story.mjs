// Local review edition. These are original companion readings, never verse text.
// Bilingual pairs use [English, Tamil]. Keep the edition's Sanskrit and English in gita.json.
export const source = Object.freeze({
  sourceWorkId: 'bhagavad-gita',
  editionId: 'besant-1922-wikisource-9822557',
  work: 'Bhagavad Gītā',
  edition: 'Annie Besant · 4th edition · 1922',
  url: 'https://en.wikisource.org/w/index.php?oldid=9822557',
  credit: 'English Wikisource contributors',
  licence: 'https://creativecommons.org/licenses/by-sa/4.0/',
  reviewStatus: 'pending'
})

const arjuna = ['Arjuna', 'அர்ஜுனன்']
const krishna = ['Krishna', 'கண்ணன்']
const sanjaya = ['Sañjaya', 'சஞ்சயன்']
const speakers = new Map([
  [arjuna, ['11.3', '11.4', '11.45', '11.46', '11.51']],
  [krishna, ['11.8', '11.32', '11.49', '11.54', '11.55']],
  [sanjaya, ['11.9', '11.10', '11.11', '11.12', '11.13', '11.14', '11.50']]
])
export function speakerFor(ref) {
  for (const [who, refs] of speakers) if (refs.includes(ref)) return who
  return null
}

export const duration = 75
export const reflection = {
  id: 'offering',
  refs: ['11.54', '11.55'],
  speaker: krishna,
  line: [
    'What could you offer Krishna today, with no ill will towards any being?',
    'எந்த உயிரிடமும் பகை கொள்ளாமல் இன்று கண்ணனுக்கு என்ன அர்ப்பணிக்கலாம்?'
  ]
}

export const beats = [
  {
    id: 'request', start: 0, refs: ['11.3', '11.4'], speaker: arjuna,
    title: ['A quiet request', 'ஒரு வேண்டுதல்'],
    line: [
      'If Krishna thinks him able to bear the sight, Arjuna longs to see his eternal form.',
      'தன்னால் காண இயலுமெனக் கண்ணன் கருதினால், அவரது அழிவற்ற திருவுருவைக் காட்டுமாறு அர்ஜுனன் வேண்டுகிறான்.'
    ],
    description: [
      'At dawn, Arjuna looks up at Krishna beside the chariot on the plain of Kurukṣetra.',
      'குருக்ஷேத்திரத்தில் விடியற்காலை. தேரருகே அர்ஜுனன் கண்ணனை நிமிர்ந்து பார்க்கிறான்.'
    ]
  },
  {
    id: 'sight', start: 9, refs: ['11.8'], speaker: krishna,
    title: ['The gift of sight', 'தெய்வீகப் பார்வை'],
    line: [
      'Krishna grants Arjuna divine sight to behold what his own eyes cannot see.',
      'கண்களுக்கு எட்டாததைக் காணக் கண்ணன் அர்ஜுனனுக்குத் தெய்வீகப் பார்வையை அருள்கிறார்.'
    ],
    description: [
      'A new light gathers around the two friends. The field is still there.',
      'இரு நண்பர்களையும் சுற்றிப் புதிய ஒளி திரள்கிறது. போர்க்களம் இன்னும் தெரிகிறது.'
    ]
  },
  {
    id: 'radiance', start: 18, refs: ['11.9', '11.10', '11.11', '11.12'], speaker: sanjaya,
    title: ['A thousand suns', 'ஆயிரம் சூரியன்கள்'],
    line: [
      'Sañjaya reaches for a comparison. Imagine a thousand suns rising together.',
      'இந்த ஒளிக்கு எதை ஒப்பிடலாம்? ஆயிரம் சூரியன்கள் ஒரே நேரத்தில் உதித்தால் எப்படி இருக்கும் என்று சஞ்சயன் எண்ணிப் பார்க்கிறார்.'
    ],
    description: [
      'Light widens beyond the chariot. Krishna’s form rises across the sky.',
      'தேரையும் தாண்டி ஒளி பரவுகிறது. கண்ணனின் திருவுரு வானெங்கும் விரிகிறது.'
    ]
  },
  {
    id: 'universe', start: 29, refs: ['11.13', '11.14'], speaker: sanjaya,
    title: ['The many in One', 'ஒன்றில் அனைத்தும்'],
    line: [
      'Arjuna sees every world, each distinct, gathered in Krishna. He bows with palms joined.',
      'கண்ணனின் திருமேனியில் எல்லா உலகங்களும் தத்தம் தனித்தன்மையுடன் ஒன்றாய்த் தெரிகின்றன. அர்ஜுனன் கைகூப்பித் தலை வணங்குகிறான்.'
    ],
    description: [
      'The vast form holds many worlds. The same small stretch of earth lies below.',
      'விஸ்வரூபத்தில் பல உலகங்கள் தெரிகின்றன. கீழே அதே சிறிய நிலப்பரப்பு.'
    ]
  },
  {
    id: 'time', start: 42, refs: ['11.32'], speaker: krishna,
    title: ['The face of Time', 'காலத்தின் முகம்'],
    line: [
      'Krishna reveals himself as Time, in whom worlds come to an end.',
      'உலகங்களை முடிவுக்குக் கொண்டுவரும் காலம் தாமே எனக் கண்ணன் உணர்த்துகிறார்.'
    ],
    description: [
      'Shadow crosses the bright expanse. The field grows dim.',
      'ஒளிப்பரப்பில் நிழல் கடக்கிறது. போர்க்களம் இருளில் மங்குகிறது.'
    ]
  },
  {
    id: 'fear', start: 51, refs: ['11.45', '11.46'], speaker: arjuna,
    title: ['Joy and trembling', 'மகிழ்ச்சியும் அச்சமும்'],
    line: [
      'Joy and fear stir together. Arjuna asks to see Krishna once more with four arms.',
      'மகிழ்ச்சியும் அச்சமும் கலக்கின்றன. நான்கு திருக்கரங்களுடன் மீண்டும் காட்சி தருமாறு அர்ஜுனன் வேண்டுகிறான்.'
    ],
    description: [
      'The immense sky hangs over Arjuna. The familiar field begins to emerge.',
      'அர்ஜுனனுக்கு மேலே பரந்த வானம். பழக்கமான களம் மீண்டும் புலப்படுகிறது.'
    ]
  },
  {
    id: 'consolation', start: 60, refs: ['11.49', '11.50'],
    speaker: ['Krishna · Sañjaya', 'கண்ணன் · சஞ்சயன்'],
    title: ['A gentle presence', 'கண்ணனின் ஆறுதல்'],
    line: [
      'Krishna calms Arjuna’s fear. Sañjaya tells how Krishna appears again in a gentle form.',
      'கண்ணன் அர்ஜுனனின் அச்சத்தைப் போக்குகிறார். மீண்டும் அவர் சாந்தமான திருவுருவில் தோன்றியதைச் சஞ்சயன் விவரிக்கிறார்.'
    ],
    description: [
      'The radiance softens. Krishna comes into view beside the chariot again.',
      'பேரொளி மெலிகிறது. தேரருகே கண்ணன் மீண்டும் தெரிகிறார்.'
    ]
  },
  {
    id: 'return', start: 69, refs: ['11.51'], speaker: arjuna, reflection,
    title: ['Beside a friend', 'நண்பனின் அருகில்'],
    line: [
      'Seeing Krishna’s gentle human form, Arjuna feels like himself again.',
      'கண்ணனின் சாந்தமான மனித உருவைக் கண்டு அர்ஜுனன் மீண்டும் மனம் தெளிகிறான்.'
    ],
    description: [
      'Two friends, the chariot and the light of dawn fill the frame once more.',
      'மீண்டும் இரு நண்பர்கள், தேர், விடியலின் ஒளி.'
    ]
  }
]

// A cited passage anchors the reading. All wording and screen imagery remain editorial.
export const citations = [...beats, reflection].flatMap(record => record.refs.map(reference => ({
  edgeId: 'arjuna.' + record.id + '.cites.' + reference,
  from: 'arjuna.' + record.id,
  to: source.editionId + '.' + reference,
  relation: 'cites',
  evidence: [{
    sourceWorkId: source.sourceWorkId,
    editionId: source.editionId,
    reference,
    url: source.url,
    supportType: 'editorial',
    reviewStatus: source.reviewStatus
  }],
  editorialNote: record === reflection
    ? 'An optional question inspired by the devotional conclusion.'
    : 'The selected text anchors a companion reading. The staging is symbolic.'
})))
