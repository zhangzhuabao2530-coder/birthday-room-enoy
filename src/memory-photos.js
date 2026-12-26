const wallSources = [
 './assets/memories/wall-1.jpg',
 './assets/memories/wall-2.jpg',
 './assets/memories/wall-3.jpg',
 './assets/memories/wall-4.jpg',
 './assets/memories/wall-5.jpg',
 './assets/memories/wall-6.jpg',
 './assets/memories/wall-7.jpg',
 './assets/memories/wall-8.jpg',
 './assets/memories/wall-9.jpg',
 './assets/memories/wall-10.jpg',
 './assets/memories/wall-11.jpg',
 './assets/memories/wall-12.jpg',
 './assets/memories/wall-13.jpg',
 './assets/memories/wall-14.jpg',
 './assets/memories/wall-15.jpg',
];

export const MEMORY_PHOTOS = wallSources.map((src, index) => ({
 id: `wall-${index + 1}`,
 caption: '',
 date: '',
 tag: `照片 · ${String(index + 1).padStart(2, '0')}`,
 note: '',
 src,
}));

export const MEMORY_FILM = './assets/memories/birthday-projector-film.mp4';

export const CAMERA_PORTRAITS = [
 '吹蜡烛前的瞬间',
 '餐桌边的笑声',
 '挑选下一首歌',
 '窗边的生日礼物',
].map((caption, index) => ({
 id: `camera-portrait-${index + 1}`,
 caption,
 date: '12月20日',
 src: `./assets/memories/portrait-${index + 1}.webp`,
}));
