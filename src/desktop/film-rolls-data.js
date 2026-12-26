let cachedRolls = null;

function createCuratedRolls() {
  if (cachedRolls) return cachedRolls;

  cachedRolls = [
    {
      id: 'mature',
      rollNo: 'ROLL 01',
      title: 'Mature',
      cnTitle: 'Golden Hour',
      subtitle: 'candles, ribbons & birthday moments',
      iso: '200',
      exp: '24 EXP',
      labelBg: '#e4d7be',
      labelInk: '#3d1512',
      labelAccent: '#9e3824',
      labelMuted: '#785a49',
      tablePos: [-1.88, 0.44, -0.52],
      tableRot: [0, 0.30, Math.PI / 2],
      photos: [
        { id: 'm-1', src: './assets/memories/roll-01-1.jpg', caption: '', date: '' },
        { id: 'm-2', src: './assets/memories/roll-01-2.jpg', caption: '', date: '' },
        { id: 'm-3', src: './assets/memories/roll-01-3.jpg', caption: '', date: '' },
        { id: 'm-4', src: './assets/memories/roll-01-4.jpg', caption: '', date: '' },
        { id: 'm-5', src: './assets/memories/roll-01-5.jpg', caption: '', date: '' },
        { id: 'm-6', src: './assets/memories/roll-01-6.png', caption: '', date: '' },
        { id: 'm-7', src: './assets/memories/roll-01-7.jpg', caption: '', date: '' },
        { id: 'm-8', src: './assets/memories/roll-01-8.jpg', caption: '', date: '' },
        { id: 'm-9', src: './assets/memories/roll-01-9.jpg', caption: '', date: '' },
        { id: 'm-10', src: './assets/memories/roll-01-10.jpg', caption: '', date: '' },
        { id: 'm-11', src: './assets/memories/roll-01-11.jpg', caption: '', date: '' },
        { id: 'm-12', src: './assets/memories/roll-01-12.jpg', caption: '', date: '' },
        { id: 'm-13', src: './assets/memories/roll-01-13.jpg', caption: '', date: '' },
        { id: 'm-14', src: './assets/memories/roll-01-14.jpg', caption: '', date: '' },
        { id: 'm-15', src: './assets/memories/roll-01-15.jpg', caption: '', date: '' },
      ],
    },
    {
      id: 'slow-days',
      rollNo: 'ROLL 02',
      title: 'slow days',
      cnTitle: 'Slow Days',
      subtitle: 'records, warm lamps & quiet evenings',
      iso: '400',
      exp: '24 EXP',
      labelBg: '#c94c26',
      labelInk: '#1c120f',
      labelAccent: '#f2d9b1',
      labelMuted: '#3b1c12',
      tablePos: [-0.52, 0.44, 0.54],
      tableRot: [0, -0.42, Math.PI / 2],
      photos: [
        { id: 's-1', src: './assets/memories/roll-02-1.jpg', caption: '', date: '' },
        { id: 's-2', src: './assets/memories/roll-02-2.jpg', caption: '', date: '' },
        { id: 's-3', src: './assets/memories/roll-02-3.jpg', caption: '', date: '' },
        { id: 's-4', src: './assets/memories/roll-02-4.jpg', caption: '', date: '' },
        { id: 's-5', src: './assets/memories/roll-02-5.jpg', caption: '', date: '' },
        { id: 's-6', src: './assets/memories/roll-02-6.jpg', caption: '', date: '' },
        { id: 's-7', src: './assets/memories/roll-02-7.jpg', caption: '', date: '' },
        { id: 's-8', src: './assets/memories/roll-02-8.jpg', caption: '', date: '' },
        { id: 's-9', src: './assets/memories/roll-02-9.jpg', caption: '', date: '' },
        { id: 's-10', src: './assets/memories/roll-02-10.jpg', caption: '', date: '' },
      ],
    },
    {
      id: 'far-away',
      rollNo: 'ROLL 03',
      title: 'far away',
      cnTitle: 'Far Away',
      subtitle: 'rain, windows & midnight lights',
      iso: '400',
      exp: '24 EXP',
      labelBg: '#274230',
      labelInk: '#efe3cb',
      labelAccent: '#cfa86e',
      labelMuted: '#b5c4b0',
      tablePos: [0.76, 0.44, -0.70],
      tableRot: [0, 0.14, Math.PI / 2],
      photos: [
        { id: 'f-1', src: './assets/memories/roll-03-1.jpg', caption: '', date: '' },
        { id: 'f-2', src: './assets/memories/roll-03-2.jpg', caption: '', date: '' },
        { id: 'f-3', src: './assets/memories/roll-03-3.jpg', caption: '', date: '' },
        { id: 'f-4', src: './assets/memories/roll-03-4.jpg', caption: '', date: '' },
        { id: 'f-5', src: './assets/memories/roll-03-5.jpg', caption: '', date: '' },
        { id: 'f-6', src: './assets/memories/roll-03-6.jpg', caption: '', date: '' },
        { id: 'f-7', src: './assets/memories/roll-03-7.jpg', caption: '', date: '' },
        { id: 'f-8', src: './assets/memories/roll-03-8.jpg', caption: '', date: '' },
        { id: 'f-9', src: './assets/memories/roll-03-9.jpg', caption: '', date: '' },
        { id: 'f-10', src: './assets/memories/roll-03-10.jpg', caption: '', date: '' },
      ],
    },
    {
      id: 'still-us',
      rollNo: 'ROLL 04',
      title: 'still us',
      cnTitle: 'Tonight',
      subtitle: 'photo booth, cake & tonight',
      iso: '800',
      exp: 'LIVE EXP',
      labelBg: '#231d1b',
      labelInk: '#f5e8d0',
      labelAccent: '#dca35a',
      labelMuted: '#b8a490',
      tablePos: [1.86, 0.44, 0.32],
      tableRot: [0, -0.16, Math.PI / 2],
      isLiveRoll: true,
      hasMatchsticks: true,
      photos: [
        { id: 'u-1', src: './assets/memories/roll-04-1.jpg', caption: '', date: '' },
        { id: 'u-2', src: './assets/memories/roll-04-2.jpg', caption: '', date: '' },
        { id: 'u-3', src: './assets/memories/roll-04-3.jpg', caption: '', date: '' },
        { id: 'u-4', src: './assets/memories/roll-04-4.jpg', caption: '', date: '' },
        { id: 'u-5', src: './assets/memories/roll-04-5.jpg', caption: '', date: '' },
        { id: 'u-6', src: './assets/memories/roll-04-6.jpg', caption: '', date: '' },
        { id: 'u-7', src: './assets/memories/roll-04-7.jpg', caption: '', date: '' },
        { id: 'u-8', src: './assets/memories/roll-04-8.jpg', caption: '', date: '' },
        { id: 'u-9', src: './assets/memories/roll-04-9.jpg', caption: '', date: '' },
        { id: 'u-10', src: './assets/memories/roll-04-10.jpg', caption: '', date: '' },
      ],
    },
  ];

  return cachedRolls;
}

export function getFilmRolls(sharedState, customUploadsByRoll = {}, frameOverrides = {}) {
  const baseRolls = createCuratedRolls();
  return baseRolls.map(roll => {
    const uploaded = customUploadsByRoll[roll.id] || [];
    const livePhotos = roll.isLiveRoll ? (sharedState?.boothPhotos || []) : [];
    const combined = [...livePhotos, ...uploaded, ...roll.photos].map((photo, idx) => {
      const override = frameOverrides[`${roll.id}:${photo.id}`];
      return {
        ...photo,
        ...(override || {}),
        frameLabel: `${String(idx + 1).padStart(2, '0')}A`,
      };
    });
    return {
      ...roll,
      photos: combined,
    };
  });
}
