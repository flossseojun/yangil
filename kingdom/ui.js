// 양일 캠퍼스 손그림 아이콘 (이모지 대신). 굵은 잉크 선 + 납작한 색.
const INK = '#231c17';
const ICON_PATHS = {
  m_chicken: '<path d="M13.5 13.5C9 17 4.5 13 7 8s9-6 12-3 1 8-5.5 8.5z" fill="#e9a35a"/><path d="M8 14l-3.5 3.5" stroke-width="3.4"/><circle cx="3.8" cy="17" r="1.6" fill="#fffaf0"/><circle cx="5.8" cy="19.5" r="1.6" fill="#fffaf0"/><path d="M10.5 8c1-1.5 2.5-2 4-2" stroke="#fff1d2" stroke-width="1.6"/>',
  m_pizza: '<path d="M3 6.5c6-3.5 12-3.5 18 0L12 21z" fill="#ffd23f"/><path d="M3 6.5c6-3.5 12-3.5 18 0" stroke="#c9843c" stroke-width="3"/><circle cx="9.5" cy="10" r="1.5" fill="#e5484d" stroke-width="1.2"/><circle cx="14" cy="11.5" r="1.5" fill="#e5484d" stroke-width="1.2"/><circle cx="12" cy="16" r="1.2" fill="#e5484d" stroke-width="1.2"/>',
  // 적 역할 · 별 조건 · 안내 (전략 전투)
  // 양평 명물
  m_bowl: '<path d="M3 11h18a9 7 0 0 1-18 0z" fill="#f2d9b0"/><path d="M5.5 11c1.5-2 4-2 6.5 0s5 2 6.5 0" stroke="#e5484d" stroke-width="2"/><path d="M8 4.5c0 1.5 1.5 1.5 1.5 3M12 3.5c0 1.5 1.5 1.5 1.5 3" stroke-width="1.6"/>',
  m_noodle: '<path d="M3 11h18a9 7 0 0 1-18 0z" fill="#fffaf0"/><path d="M6 11c2-3 4 1 6-2s4 2 6-1" stroke="#c9a06a" stroke-width="1.8"/><circle cx="15" cy="9" r="1.8" fill="#8fd06a"/><path d="M17 3l-5 8M20 4l-6 7" stroke-width="1.6"/>',
  m_cup: '<path d="M6 7h12l-1.5 13.5h-9z" fill="#c86bff"/><path d="M6 7h12" stroke-width="2.4"/><path d="M13 7l2-4.5h3" stroke-width="1.8"/>',
  m_tea: '<path d="M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6z" fill="#d8f0c8"/><path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8 3.5c0 1.5 1.5 1.5 1.5 3M12 3.5c0 1.5 1.5 1.5 1.5 3" stroke-width="1.6"/>',
  m_bread: '<path d="M3.5 14a8.5 6 0 0 1 17 0v4a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18z" fill="#e9b56a"/><path d="M8 12l1 2.5M12 11l1 2.5M16 12l1 2.5" stroke-width="1.8"/>',
  m_berry: '<circle cx="8.5" cy="14" r="4.5" fill="#5b6fd8"/><circle cx="15.5" cy="14.5" r="4.5" fill="#4b5cc4"/><circle cx="12" cy="9" r="4" fill="#6c80e8"/><path d="M12 5V2.5M10.5 3.5L12 2.5l1.5 1" stroke-width="1.6"/>',
  m_straw: '<path d="M12 21c-4.5-2-7.5-6-7.5-9.5a4 4 0 0 1 4-4h7a4 4 0 0 1 4 4C19.5 15 16.5 19 12 21z" fill="#ff5a6a"/><path d="M8 7.5l4-3 4 3" fill="#5fae4e"/><path d="M9 12h.1M12 14.5h.1M15 12h.1M12 10h.1" stroke="#ffe58a" stroke-width="2"/>',
  m_shrimp: '<path d="M19 7c-6-3-14 0-14 7 0 3 2.5 5 5 5 2 0 3-1.5 2-3-1.5-2-4.5-1.5-4.5-4 0-3 6-5 11.5-2z" fill="#ff9f6a"/><path d="M19 7l3-3M19 7l3.5 1" stroke-width="1.6"/><circle cx="16" cy="8" r=".8" fill="#231c17"/>',
  m_fish: '<path d="M3 12c3-5 10-6 14-2l4-3v10l-4-3c-4 4-11 3-14-2z" fill="#7fb3ff"/><circle cx="7.5" cy="11" r="1" fill="#231c17"/><path d="M11 9.5c1 1.5 1 3.5 0 5" stroke-width="1.6"/>',
  m_melon: '<path d="M2.5 9.5h19a9.5 9.5 0 0 1-19 0z" fill="#5fae4e"/><path d="M4.5 9.5h15a7.5 7.5 0 0 1-15 0z" fill="#ff5a6a"/><path d="M9 12.5h.1M12 14.5h.1M15 12.5h.1" stroke-width="2.2"/>',
  m_pumpkin: '<path d="M12 7c-4.5 0-8 2.5-8 7s3.5 6.5 8 6.5 8-2 8-6.5S16.5 7 12 7z" fill="#5fae4e"/><path d="M12 7c-2 2-2 11.5 0 13.5M12 7c2 2 2 11.5 0 13.5" stroke-width="1.6"/><path d="M12 7V3.5h2.5" stroke-width="1.8"/>',
  m_cow: '<path d="M6 9c0-3 3-4.5 6-4.5s6 1.5 6 4.5v6a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4z" fill="#fffaf0"/><path d="M6 9H3l1.5-2.5H6.5M18 9h3l-1.5-2.5h-2" stroke-width="1.8"/><path d="M8.5 15h7a2 2 0 0 1 0 4h-7a2 2 0 0 1 0-4z" fill="#ffb0b0"/><circle cx="9.5" cy="10.5" r=".9" fill="#231c17"/><circle cx="14.5" cy="10.5" r=".9" fill="#231c17"/>',
  m_sheep: '<path d="M6 13a6 5 0 1 1 12 0c1.5.5 2 2.5.5 3.5-1 3-12 3-13 0-1.5-1-1-3 .5-3.5z" fill="#fffaf0"/><ellipse cx="12" cy="12" rx="3" ry="3.5" fill="#3a3145"/><circle cx="11" cy="11.5" r=".7" fill="#fff" stroke="none"/><circle cx="13" cy="11.5" r=".7" fill="#fff" stroke="none"/><path d="M9 20v1.5M15 20v1.5" stroke-width="2"/>',
  m_leaf: '<path d="M5 19C5 10 11 4.5 19.5 4.5 19.5 13 14 19 5 19z" fill="#8fd06a"/><path d="M5 19L14 10" stroke-width="1.8"/><path d="M9.5 14.5h3M12 12v-3" stroke-width="1.6"/>',
  m_drop: '<path d="M12 2.5c4 5 6.5 8.5 6.5 12a6.5 6.5 0 0 1-13 0c0-3.5 2.5-7 6.5-12z" fill="#a8dcff"/><path d="M9 15a3 3 0 0 0 3 3" stroke="#fffaf0" stroke-width="2"/>',
  m_scope: '<path d="M4 12.5l11-6 2.5 4.5-11 6z" fill="#7fb3ff"/><path d="M15 6.5l3-1.5 2.5 4.5-3 1.5z" fill="#ffd23f"/><path d="M10 15l-3 6.5M10 15l3 6.5"/>',
  m_camera: '<rect x="2.5" y="7" width="19" height="13" rx="2.5" fill="#fffaf0"/><path d="M8 7l1.5-3h5L16 7"/><circle cx="12" cy="13.5" r="4" fill="#7fb3ff"/><path d="M17.5 10h.1" stroke-width="2.4"/>',
  m_boat: '<path d="M3 16h18l-2.5 4.5h-13z" fill="#c98a5a"/><path d="M12 16V3"/><path d="M12 4l7 10h-7z" fill="#ffd23f"/><path d="M12 6l-5.5 8H12z" fill="#ffe9a8"/>',
  m_bike: '<circle cx="6" cy="16" r="4" fill="#fffaf0"/><circle cx="18" cy="16" r="4" fill="#fffaf0"/><path d="M6 16l4-7h6l2 7M10 9l3 7h-7M15 6h2.5" stroke-width="1.8"/>',
  m_jar: '<rect x="5.5" y="8" width="13" height="13" rx="3" fill="#7a5ac8"/><rect x="6.5" y="4" width="11" height="4" rx="1" fill="#e9b56a"/><path d="M9 13.5h6" stroke="#fffaf0" stroke-width="2"/>',
  m_rice: '<path d="M5 8c0-2 2-3.5 7-3.5S19 6 19 8l1 11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" fill="#f3ead6"/><path d="M7 4.5l2.5 3.5h5L17 4.5" stroke-width="1.6"/><path d="M9 14l3-3 3 3M12 11v6" stroke="#5fae4e" stroke-width="1.8"/>',
  m_dog: '<rect x="9" y="2.5" width="6" height="19" rx="3" fill="#e9b56a"/><path d="M12 21.5v1.5" stroke-width="2"/><path d="M10 7c1.5 1 2.5 1 4 0M10 11c1.5 1 2.5 1 4 0M10 15c1.5 1 2.5 1 4 0" stroke="#e5484d" stroke-width="1.6"/>',
  m_lotus: '<path d="M12 4c2.5 3 2.5 8 0 12-2.5-4-2.5-9 0-12z" fill="#ffb0c8"/><path d="M12 16c-3-1-6-4-6.5-8 3 .5 5.5 3 6.5 8zM12 16c3-1 6-4 6.5-8-3 .5-5.5 3-6.5 8z" fill="#ff8fb0"/><path d="M4 18c4 2.5 12 2.5 16 0" stroke="#5fae4e" stroke-width="2"/>',
  m_sled: '<path d="M4 13h14l2-3" stroke-width="2.2"/><rect x="4" y="9" width="13" height="4" rx="1" fill="#e5484d"/><path d="M3 17h15a3 3 0 0 0 3-3M7 13v4M14 13v4" stroke-width="1.8"/>',
  m_paddle: '<path d="M4 20L16 8" stroke-width="2.4"/><path d="M15 9l3-6.5 3.5 3.5L15 9z" fill="#ffd23f"/><path d="M2.5 17c3 2 6 2 9 0" stroke="#7fb3ff" stroke-width="2"/>',
  m_book: '<path d="M3 5c3-1 6-1 9 1v14c-3-2-6-2-9-1z" fill="#fffaf0"/><path d="M21 5c-3-1-6-1-9 1v14c3-2 6-2 9-1z" fill="#cfe3ff"/>',
  m_booth: '<path d="M3 9l2-5h14l2 5z" fill="#ff7a7a"/><path d="M7 4l-1 5M11 4v5M13 4v5M17 4l1 5" stroke-width="1.4"/><rect x="4" y="9" width="16" height="11" fill="#fffaf0"/><path d="M4 14h16"/>',
  m_house: '<path d="M4 20V11l8-6 8 6v9z" fill="#cfe8b8"/><path d="M2.5 12l9.5-7.5L21.5 12" stroke-width="2"/><rect x="9.5" y="14" width="5" height="6" fill="#fffaf0"/>',
  gift: '<rect x="3.5" y="10" width="17" height="11" rx="1.5" fill="#ff7a7a"/><rect x="2.5" y="7" width="19" height="4" rx="1" fill="#ffb0b0"/><path d="M12 7v14" stroke-width="2.4"/><path d="M12 7c-2-4-6-4-6-1.5S9 7 12 7zM12 7c2-4 6-4 6-1.5S15 7 12 7z" fill="#ffd23f"/>',
  talk: '<path d="M4 5h16a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 17h-9l-5 4v-4H4a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 4 5z" fill="#fffaf0"/><path d="M7.5 11h.1M12 11h.1M16.5 11h.1" stroke-width="2.6"/>',
  hammer: '<path d="M13 9.5l-9 9 2.5 2.5 9-9" fill="#c98a5a"/><path d="M10.5 4.5l5-2 6 6-2 5-3-3-3 1-3-3 1-3z" fill="#9aa4b2"/>',
  lvup: '<circle cx="12" cy="12" r="9" fill="#8fd06a"/><path d="M12 17V7.5M7.5 11.5L12 7l4.5 4.5" stroke-width="2.4"/>',
  bubble: '<circle cx="12" cy="11" r="8" fill="#e6f0ff"/><path d="M8 19.5l-1.5 2.5 3.5-1.5" fill="#e6f0ff"/><path d="M12 7v8M8 11h8" stroke="#5b8def" stroke-width="2.4"/>',
  f_rush: '<path d="M6 13.5V9a2 2 0 0 1 4 0v-1a2 2 0 0 1 4 0v1a2 2 0 0 1 4 0v5.5a6 6 0 0 1-6 6h-.5A5.5 5.5 0 0 1 6 15z" fill="#ff7a5c"/><path d="M10 8v4M14 8v4"/><path d="M3 5l2 1.5M5 2.5l1 2.2" stroke-width="1.8"/>',
  f_shield: '<path d="M12 2.8l7.5 2.7v6c0 4.8-3.2 8.2-7.5 9.8C7.7 19.7 4.5 16.3 4.5 11.5v-6z" fill="#7fa8f0"/><path d="M12 6.5v11M7.5 10.5h9" stroke="#fffaf0" stroke-width="2.2"/>',
  f_heal: '<rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="#fffaf0"/><path d="M12 7.5v9M7.5 12h9" stroke="#3fae62" stroke-width="3"/>',
  f_sneak: '<path d="M3.5 10.5c2-3.5 15-3.5 17 0v3c-2 3.5-15 3.5-17 0z" fill="#3a3145"/><path d="M7 12h3.5M13.5 12H17" stroke="#fffaf0" stroke-width="2"/><path d="M20 11l2.5-2M20 13l2.5 1.5" stroke-width="1.8"/>',
  f_jam: '<path d="M12 12v9M8.5 21h7"/><circle cx="12" cy="10" r="2.2" fill="#ffd23f"/><path d="M7.5 6.5a6.5 6.5 0 0 0 0 7M16.5 6.5a6.5 6.5 0 0 1 0 7M4.8 4a10 10 0 0 0 0 12M19.2 4a10 10 0 0 1 0 12"/>',
  f_buff: '<path d="M6 21V3"/><path d="M6 4h12l-3 4 3 4H6z" fill="#ff9f1c"/>',
  crown: '<path d="M3.5 18l-1-10 5 4 4.5-7 4.5 7 5-4-1 10z" fill="#ffd23f"/><path d="M4 18h16v2.5H4z" fill="#e9b949"/>',
  tower: '<path d="M7 21V8h10v13z" fill="#d9cbb0"/><path d="M6 8V4.5h2.5V6H11V4.5h2V6h2.5V4.5H18V8z" fill="#b9a585"/><path d="M10.5 21v-4a1.5 1.5 0 0 1 3 0v4"/><path d="M10.5 11h3"/>',
  clock: '<circle cx="12" cy="13" r="8" fill="#fffaf0"/><path d="M12 9v4.5l3 2"/><path d="M9.5 2.5h5M12 2.5V5"/>',
  hand: '<path d="M7.5 12V6a1.6 1.6 0 0 1 3.2 0v4.5V4.5a1.6 1.6 0 0 1 3.2 0v6V6a1.6 1.6 0 0 1 3.2 0v8a6.5 6.5 0 0 1-6.5 6.5h-.4a6 6 0 0 1-4.6-2.2L3.5 15a1.6 1.6 0 0 1 2.4-2.1z" fill="#ffd9b0"/>',
  chain: '<rect x="2.5" y="8.5" width="11" height="7" rx="3.5" fill="#ffd23f" transform="rotate(-30 8 12)"/><rect x="10.5" y="8.5" width="11" height="7" rx="3.5" fill="#fffaf0" transform="rotate(-30 16 12)"/>',
  warn: '<path d="M12 3.5L21.5 20h-19z" fill="#ffd23f"/><path d="M12 9.5v5M12 17.3v.2" stroke-width="2.4"/>',
  muscle: '<path d="M4 17c0-6 3-11 6-12.5l2.5 2-1.5 2.5 1 2c3-2.5 8-1.5 8 3 0 3-2.5 4.5-6 4.5H6.5A2.5 2.5 0 0 1 4 17z" fill="#ffc48a"/><path d="M12.5 11.5c1.5 1 1.5 3 0 4"/>',
  noheal: '<rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="#fffaf0"/><path d="M12 7.5v9M7.5 12h9" stroke="#3fae62" stroke-width="3"/><path d="M5 19L19 5" stroke="#e5484d" stroke-width="2.6"/>',
  sparkle: '<path d="M12 2.5l2.2 6.8 6.8 2.7-6.8 2.7L12 21.5l-2.2-6.8L3 12l6.8-2.7z" fill="#ffd23f"/>',
  check: '<circle cx="12" cy="12" r="9" fill="#8fd06a"/><path d="M7.5 12.5l3 3 6-6.5" stroke-width="2.4"/>',
  cloud: '<path d="M7 19a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.4 1.6A3.8 3.8 0 0 1 17.5 19z" fill="#e6f0ff"/>',
  phone: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5" fill="#fffaf0"/><path d="M10.5 18.5h3"/>',
  share: '<path d="M12 14V3M7.5 7.5L12 3l4.5 4.5"/><path d="M8 10.5H5.5V21h13V10.5H16"/>',
  know: '<rect x="5" y="3" width="14" height="18" rx="2" fill="#5b8def"/><path d="M8.5 3v18"/><path d="M11.5 8h4.5M11.5 11.5h4.5" stroke="#fff"/>',
  snack: '<path d="M4 12.5a8 5.5 0 0 1 16 0V18a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18z" fill="#f2b25c"/><path d="M9 9.5l1 3M13 9l1 3M16.5 10l.6 2.5"/>',
  power: '<path d="M13.5 2.5L5 13.5h6l-1.5 8 9-11.5h-6z" fill="#ffd23f"/>',
  coin: '<circle cx="12" cy="12" r="8.5" fill="#ffc83a"/><circle cx="12" cy="12" r="5.5" fill="#ffe08a"/><path d="M10 9.5h4M12 9.5v5M10 14.5h4"/>',
  fight: '<path d="M4 4l9 9" stroke-width="3.2"/><path d="M4 4l9 9" stroke="#e6edf3" stroke-width="1.4"/><path d="M20 4l-9 9" stroke-width="3.2"/><path d="M20 4l-9 9" stroke="#e6edf3" stroke-width="1.4"/><path d="M9.5 15.5l5-5M14.5 15.5l-5-5" stroke="#e5484d" stroke-width="2.6"/><path d="M7 17l-2.5 2.5M17 17l2.5 2.5"/>',
  school: '<path d="M3 20.5V10l9-5 9 5v10.5z" fill="#f3ead6"/><path d="M3 10l9-5 9 5" fill="#2b4a3c"/><rect x="10" y="14" width="4" height="6.5" fill="#8a5a34"/><path d="M12 5V1.8l3 1.2-3 1.2"/><path d="M6.5 13h1.5M16 13h1.5"/>',
  rotate: '<path d="M19 12a7 7 0 1 1-2.2-5.1"/><path d="M19.5 3.5v4.5H15"/>',
  plus: '<path d="M12 5v14M5 12h14" stroke-width="2.6"/>',
  minus: '<path d="M5 12h14" stroke-width="2.6"/>',
  pause: '<rect x="6" y="5" width="4" height="14" rx="1" fill="' + INK + '"/><rect x="14" y="5" width="4" height="14" rx="1" fill="' + INK + '"/>',
  play: '<path d="M7 4.5v15l12-7.5z" fill="' + INK + '"/>',
  sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="#ffd23f"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  mute: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="#d8d0c0"/><path d="M15.5 9.5l5 5M20.5 9.5l-5 5"/>',
  music: '<path d="M9 17V5l10-2v12" /><circle cx="6.5" cy="17.5" r="2.8" fill="#ffd23f"/><circle cx="16.5" cy="15" r="2.8" fill="#ffd23f"/>',
  musicOff: '<path d="M9 17V5l10-2v12" /><circle cx="6.5" cy="17.5" r="2.8" fill="#d8d0c0"/><circle cx="16.5" cy="15" r="2.8" fill="#d8d0c0"/><path d="M3 3l18 18" stroke-width="2.6"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2" fill="#ffd23f"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/><path d="M12 14.5v2.5"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10C19.5 15.4 12 20 12 20z" fill="#ff6b8b"/>',
  heartOff: '<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10C19.5 15.4 12 20 12 20z" fill="#fffaf0" stroke-dasharray="2.5 2.5"/>',
  star: '<path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.1l-5.7 3.2 1.2-6.4-4.7-4.4 6.4-.8z" fill="#ffd23f"/>',
  starOff: '<path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.1l-5.7 3.2 1.2-6.4-4.7-4.4 6.4-.8z" fill="#5a524a" stroke="#3a332c"/>',
  info: '<circle cx="12" cy="12" r="9" fill="#fffaf0"/><path d="M12 11v6" stroke-width="2.6"/><circle cx="12" cy="7.6" r=".6" fill="' + INK + '" stroke-width="1.6"/>',
  back: '<path d="M14.5 5.5L8 12l6.5 6.5" stroke-width="2.6"/>',
  next: '<path d="M9.5 5.5L16 12l-6.5 6.5" stroke-width="2.6"/>',
  close: '<path d="M6 6l12 12M18 6L6 18" stroke-width="2.6"/>',
  // 건물
  store: '<path d="M4 10v10h16V10" fill="#ffe2b8"/><path d="M3 5h18l-1 5H4z" fill="#fff"/><path d="M7.5 5l-.8 5M12 5v5M16.5 5l.8 5" stroke="#e0573b" stroke-width="2.6"/><path d="M3 5h18l-1 5H4z"/><rect x="10" y="14" width="4" height="6" fill="#8a5a34"/>',
  lab: '<path d="M9.5 3h5M10.5 3v6l-5.5 9.5A1.6 1.6 0 0 0 6.4 21h11.2a1.6 1.6 0 0 0 1.4-2.5L13.5 9V3" fill="#dff1f7"/><path d="M7.4 15h9.2l2.4 3.5a1.6 1.6 0 0 1-1.4 2.5H6.4A1.6 1.6 0 0 1 5 18.5z" fill="#6cd39a"/><circle cx="11" cy="17.5" r=".8" fill="#fff" stroke="none"/>',
  gym: '<circle cx="12" cy="12" r="8.5" fill="#f08a3c"/><path d="M3.5 12h17M12 3.5v17M6 6a9 9 0 0 1 0 12M18 6a9 9 0 0 0 0 12"/>',
  library: '<rect x="3.5" y="5" width="4.5" height="15" rx="1" fill="#e5484d"/><rect x="8" y="3" width="4.5" height="17" rx="1" fill="#5b8def"/><path d="M13.5 6.2l4.3-1.2 3.6 13.6-4.3 1.2z" fill="#6cd39a"/><path d="M5.8 8.5v2M10.2 7v2"/>',
  club: '<path d="M5 21V3" stroke-width="2.4"/><path d="M5 4h13l-3 4 3 4H5z" fill="#2f8f6b"/><path d="M9 8h4" stroke="#ffd23f"/>',
  ginkgo: '<path d="M12 21v-7" stroke-width="2.4"/><path d="M12 14C7 14 3 10 3.5 5.5 7 7 9.5 6 12 4c2.5 2 5 3 8.5 1.5C21 10 17 14 12 14z" fill="#ffc62e"/><path d="M12 4.5v5"/>',
  bench: '<rect x="3" y="7" width="18" height="4" rx="1" fill="#c98a4a"/><rect x="3" y="12.5" width="18" height="3" rx="1" fill="#c98a4a"/><path d="M5.5 15.5V20M18.5 15.5V20"/>',
  flower: '<path d="M12 21v-8" stroke="#3f8a3a" stroke-width="2.4"/><path d="M12 16c-3 0-4.5-2-4.5-2s2 -1.5 4.5 0" fill="#6cd39a"/><path d="M7 5.5l2.5 2L12 4l2.5 3.5L17 5.5V10a5 5 0 0 1-10 0z" fill="#ff6b8b"/>',
  planter: '<path d="M6 13h12l-1.5 8h-9z" fill="#c96a3a"/><circle cx="12" cy="8" r="5" fill="#5fae4e"/><circle cx="14.5" cy="6.5" r="1.2" fill="#ff6b8b" stroke="none"/>',
  lamp: '<path d="M12 9v12M8 21h8" stroke-width="2.4"/><circle cx="12" cy="6" r="3.5" fill="#ffe8a0"/>',
  vending: '<rect x="6" y="2.5" width="12" height="19" rx="1.5" fill="#e5484d"/><rect x="8.5" y="5" width="7" height="8" fill="#dff1f7"/><path d="M9 17h6"/>',
  fountain: '<path d="M3 17h18l-1.5 4h-15z" fill="#d9d2c2"/><path d="M12 17V9" stroke-width="2.4"/><path d="M12 9c-3 0-5 3-5 6M12 9c3 0 5 3 5 6" stroke="#5b8def"/><circle cx="12" cy="7" r="2" fill="#9fd8f0"/>',
  note: '<rect x="5" y="3" width="14" height="18" rx="2" fill="#2b4a3c"/><rect x="7.5" y="5.5" width="9" height="5" rx="1" fill="#fffaf0"/><path d="M5 7h-1.5M5 12h-1.5M5 17h-1.5" stroke-width="2"/><path d="M15 21v-4l1.5 1 1.5-1v4" fill="#ffd23f"/>',
  pencil: '<path d="M4 20l1.2-4.6L16.5 4.1a2 2 0 0 1 2.9 0l.5.5a2 2 0 0 1 0 2.9L8.6 18.8z" fill="#ffd23f"/><path d="M14.5 6l3.5 3.5M4 20l4.6-1.2"/><path d="M5.2 15.4l3.4 3.4" />',
  pcase: '<rect x="2.5" y="7" width="19" height="10" rx="4" fill="#5b8def"/><path d="M2.5 11.5h19"/><rect x="10" y="9.8" width="4" height="3.4" rx="1" fill="#ffd23f"/>',
  marker: '<path d="M14 3.5l6.5 6.5-8.5 8.5H6V12.5z" fill="#b8f06a"/><path d="M6 18.5L3.5 21H8M10.5 7l6.5 6.5"/>',
  gymsuit: '<path d="M8 3.5L3 6.5l2 4 2-1V20.5h10V9.5l2 1 2-4-5-3c-.6 1.6-2.2 2.6-4 2.6S8.6 5.1 8 3.5z" fill="#e5484d"/><path d="M12 9v11"/>',
  earphone: '<path d="M5 15v-3a7 7 0 0 1 14 0v3"/><rect x="3" y="14" width="5" height="7" rx="2" fill="#c86bff"/><rect x="16" y="14" width="5" height="7" rx="2" fill="#c86bff"/>',
  goldpen: '<path d="M5 19l2-6L16 4l4 4-9 9z" fill="#ffd23f"/><path d="M5 19l1.5-1.5M14 6l4 4"/><circle cx="18.5" cy="5.5" r="1" fill="#fff"/>',
  snowman: '<circle cx="12" cy="16" r="5" fill="#fff"/><circle cx="12" cy="8" r="3.5" fill="#fff"/><path d="M9 4.5h6M10 4.5V2h4v2.5" fill="#231c17"/><path d="M12 8.5l2.5.8" stroke="#ff8a3c"/>',
  cherry: '<path d="M12 21v-7"/><circle cx="12" cy="9" r="6" fill="#ffb7cf"/><circle cx="9" cy="8" r="1" fill="#fff"/><circle cx="14.5" cy="10.5" r="1" fill="#fff"/>',
  flags: '<path d="M2 5c6 4 14 4 20 0"/><path d="M5 6.5l1 4 2-3.5z" fill="#e5484d"/><path d="M10 7.6l1 4 2-3.7z" fill="#ffd23f"/><path d="M15 7.3l1 4 2-3.8z" fill="#5b8def"/>',
  parasol: '<path d="M3 11a9 7 0 0 1 18 0z" fill="#e5484d"/><path d="M12 11v10M9 21h6M8 11a4 7 0 0 1 8 0" />',
  booth: '<path d="M2 9l3-5h14l3 5z" fill="#e5484d"/><path d="M4 9v11M20 9v11"/><rect x="5" y="13" width="14" height="5" fill="#ffd23f"/>',
  banner: '<path d="M4 3v18M20 3v18"/><rect x="4" y="5" width="16" height="8" fill="#fffaf0"/><path d="M7 9h10" stroke="#e5484d"/>',
  xmas: '<path d="M12 2l4 6h-2l4 6h-3l4 5H5l4-5H6l4-6H8z" fill="#2f8f4e"/><path d="M12 19v3"/><circle cx="12" cy="2.5" r="1.3" fill="#ffd23f"/>',
  compass: '<circle cx="12" cy="12" r="9" fill="#fffaf0"/><path d="M15.5 8.5l-2 5-5 2 2-5z" fill="#e5484d"/><circle cx="12" cy="12" r="1"/>',
  train: '<rect x="5" y="3" width="14" height="14" rx="3" fill="#2f6fb8"/><rect x="7.5" y="5.5" width="9" height="4" rx="1" fill="#dff1fb"/><circle cx="9" cy="13.5" r="1.2" fill="#ffd23f"/><circle cx="15" cy="13.5" r="1.2" fill="#ffd23f"/><path d="M8 17l-2 4M16 17l2 4"/>',
  sweep: '<path d="M14 3l7 7-9 9H5v-7z" fill="#ffd23f"/><path d="M9.5 14.5L5 19M14 3l7 7"/><path d="M3 21h8"/>',
  album: '<rect x="4" y="3" width="16" height="18" rx="2" fill="#8a5a34"/><rect x="7" y="6" width="10" height="7" rx="1" fill="#fffaf0"/><path d="M8 16h8"/>',
  trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0z" fill="#ffd23f"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 21h8M9 18h6"/>',
  w_hat: '<path d="M4 15c0-4.4 3.6-8 8-8s8 3.6 8 8" fill="#5b8def"/><path d="M2.5 15.5h15c2 0 3.5.8 4 2H2.5z" fill="#5b8def"/><circle cx="12" cy="6" r="1.6" fill="#ffd23f"/>',
  w_top: '<path d="M8 3.5L3 7l2.2 4L7 10v10.5h10V10l1.8 1L21 7l-5-3.5c-.8 1.4-2.3 2.3-4 2.3s-3.2-.9-4-2.3z" fill="#9b7bd8"/><path d="M10 13.5h4"/>',
  w_pants: '<path d="M6 3h12l1 17.5h-5.2L12 10l-1.8 10.5H5z" fill="#3f6fb5"/><path d="M6 6.5h12"/>',
  w_shoes: '<path d="M3 17V11h6l2.5 2.5L19 15c1.4.4 2 1.4 2 2.5v.5H3z" fill="#e5484d"/><path d="M3 18h18M9 11v3M11.5 13.5l-1 2"/>',
  uniform: '<path d="M8 3l4 3 4-3 5 4-2 4-2-1v11H7V10l-2 1-2-4z" fill="#2b4a3c"/><path d="M12 6v14"/><path d="M10 9l2 2 2-2" stroke="#ffd23f"/>',
  chalk: '<rect x="3" y="12" width="18" height="8" rx="1" fill="#c86bff"/><rect x="5" y="5" width="3" height="8" rx="1" fill="#fff"/><rect x="10" y="4" width="3" height="9" rx="1" fill="#ffd23f"/><rect x="15" y="6" width="3" height="7" rx="1" fill="#ff8fb3"/>',
  medal: '<path d="M8 2l2 7M16 2l-2 7" stroke="#e5484d"/><circle cx="12" cy="15" r="6" fill="#ffd23f"/><path d="M12 12l1 2h2l-1.5 1.5.5 2-2-1-2 1 .5-2L9 14h2z" fill="#fff" stroke-width="1"/>',
  mic: '<rect x="9" y="2.5" width="6" height="11" rx="3" fill="#6b7078"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4M8 21h8"/>',
  cog: '<circle cx="12" cy="12" r="3.2" fill="#ffd23f"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/><circle cx="12" cy="12" r="6.5"/>',
  friends: '<circle cx="8.5" cy="8" r="3.5" fill="#ffd9b8"/><circle cx="16" cy="9" r="3" fill="#ffd9b8"/><path d="M2.5 20c.5-4 3-6 6-6s5.5 2 6 6z" fill="#5b8def"/><path d="M12.5 15.2c1-.8 2.2-1.2 3.5-1.2 2.6 0 4.6 1.8 5 5h-6.5" fill="#6cd39a"/>',
  capsule: '<path d="M4.5 12a7.5 7.5 0 0 1 15 0z" fill="#e5484d"/><path d="M4.5 12a7.5 7.5 0 0 0 15 0z" fill="#fffaf0"/><path d="M3.5 12h17"/><circle cx="9" cy="8.5" r="1.3" fill="#fff" stroke="none"/>',
  clipboard: '<rect x="5" y="4" width="14" height="17" rx="2" fill="#fffaf0"/><rect x="9" y="2.5" width="6" height="3.5" rx="1" fill="#ffd23f"/><path d="M8.5 11h7M8.5 14.5h7M8.5 18h4"/>',
  expand: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" stroke-width="2.6"/>',
  shrink: '<path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5" stroke-width="2.6"/>',
  main: '<path d="M3 20.5V10l9-5 9 5v10.5z" fill="#f3ead6"/><path d="M3 10l9-5 9 5" fill="#2b4a3c"/><rect x="10" y="14" width="4" height="6.5" fill="#8a5a34"/>',
};
function drawIcon(name, size = 18, cls = '') {
  return `<svg class="ico ${cls}" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[name] || ''}</svg>`;
}
// 자원 묶음: { know: 10, snack: 4 } → 아이콘 + 숫자
const RES_ORDER = ['know', 'snack', 'power', 'coin'];
// 자원마다 하는 일 (자원 칸을 누르면 보여 준다)
const RES_INFO = {
  know:  { name: '지식', use: '시설 복구 · 레벨업, 구역 넓히기', from: '본관 · 별관 · 정경관 · 컴퓨터실 · 비닐하우스' },
  snack: { name: '간식', use: '친구 레벨업 (빨리 키우기)', from: '매점 · 학생식당 · 보건실 · 천문대' },
  power: { name: '체력', use: '꾸미기 놓기, 친구 각성', from: '운동장 · 다목적관 · 방송실' },
  coin:  { name: '용돈', use: '친구 뽑기, 문구점 장비', from: '전투 승리 · 친구 의뢰 · 출석 · 오늘의 미션 · 시장 교환' },
};
const resText = (cost, size = 13) => RES_ORDER.filter(k => cost && cost[k]).map(k => `<span class="rs">${drawIcon(k, size)}${cost[k]}</span>`).join('');

// 전체화면: 되는 기기는 바로 전체화면, 안 되는 기기(아이폰 사파리)는 '홈 화면에 추가' 안내
const isStandalone = () => matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone === true;
function setupFullscreen(btn, landscape) {
  if (!btn) return;
  const can = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  if (isStandalone()) { btn.hidden = true; return; }
  const draw = () => { const on = !!(document.fullscreenElement || document.webkitFullscreenElement); btn.innerHTML = drawIcon(on ? 'shrink' : 'expand', 20); btn.setAttribute('aria-label', on ? '전체화면 끄기' : '전체화면'); };
  draw(); document.addEventListener('fullscreenchange', draw); document.addEventListener('webkitfullscreenchange', draw);
  btn.addEventListener('click', async e => {
    e.stopPropagation();
    if (!can) { showInstallTip(); return; }
    try {
      if (document.fullscreenElement || document.webkitFullscreenElement) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
      const el = document.documentElement; await (el.requestFullscreen || el.webkitRequestFullscreen).call(el, { navigationUI: 'hide' });
      if (landscape && screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {});
    } catch (err) { showInstallTip(); }
  });
}
function showInstallTip() {
  let el = document.getElementById('install-tip');
  if (!el) { el = document.createElement('div'); el.id = 'install-tip'; document.body.appendChild(el); }
  el.innerHTML = `<div class="it-box"><b>주소창 없이 크게 하기</b><p>아이폰: 아래 <b>공유 버튼</b> → <b>홈 화면에 추가</b><br>안드로이드: 오른쪽 위 <b>⋮</b> → <b>홈 화면에 추가</b></p><p>홈 화면 아이콘으로 열면 앱처럼 화면 전체를 써요.</p><button>알겠어요</button></div>`;
  el.hidden = false; el.querySelector('button').onclick = () => { el.hidden = true; };
}
// 스크롤 대신 페이지: box(.pg) 안의 아이템을 box 높이에 맞게 나누고 ◀ 1/3 ▶ 로 넘긴다 (옆으로 밀어도 넘어감)
const PAGE_AT = {};
function paginate(box, key) {
  if (!box) return;
  const old = box.nextElementSibling; if (old && old.classList.contains('pager')) old.remove();
  const kids = [...box.children]; kids.forEach(k => { k.style.display = ''; });
  const nav = document.createElement('div'); nav.className = 'pager'; box.after(nav);
  if (!kids.length || !box.clientHeight) { nav.hidden = true; return; }
  if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
  let H, pages, s;
  // 먼저 쪽 버튼 없이 재 보고, 한 쪽에 안 들어갈 때만 버튼 자리를 빼고 다시 나눈다
  for (const bare of [true, false]) {
  nav.hidden = bare; H = box.clientHeight; pages = []; s = 0;
  while (s < kids.length) {
    kids.forEach((k, i) => { k.style.display = i < s ? 'none' : ''; });
    const top = kids[s].offsetTop; let e = s + 1;
    while (e < kids.length && kids[e].offsetTop + kids[e].offsetHeight - top <= H + 1) e++;
    pages.push([s, e]); s = e;
  }
  if (pages.length < 2) break;
  }
  nav.hidden = false;
  let p = Math.min(PAGE_AT[key] || 0, pages.length - 1);
  const show = () => {
    PAGE_AT[key] = p; kids.forEach((k, i) => { k.style.display = i >= pages[p][0] && i < pages[p][1] ? '' : 'none'; });
    nav.innerHTML = `<button type="button" data-pg="-1" aria-label="이전 쪽" ${p ? '' : 'disabled'}>◀</button><span>${p + 1} / ${pages.length}</span><button type="button" data-pg="1" aria-label="다음 쪽" ${p < pages.length - 1 ? '' : 'disabled'}>▶</button>`;
  };
  if (pages.length < 2) { nav.classList.add('one'); show(); return; }
  nav.addEventListener('click', e => { const b = e.target.closest('[data-pg]'); e.stopPropagation(); if (!b || b.disabled) return; p += +b.dataset.pg; show(); if (typeof KS !== 'undefined') KS.fx('click'); });
  let sx = null;
  box.ontouchstart = e => { sx = e.touches[0].clientX; };
  box.ontouchend = e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 50) { const np = p + (dx < 0 ? 1 : -1); if (np >= 0 && np < pages.length) { p = np; show(); } } };
  show();
}
const paginateIn = (root, prefix = '') => { if (root) root.querySelectorAll('.pg').forEach((b, i) => paginate(b, prefix + (b.dataset.pg || i))); };

// 잘못 밀거나 두 손가락이 닿아도 화면이 확대 · 새로고침되지 않게 (목록 밀기와 한 손가락 조작은 그대로)
(function noZoom() {
  const st = document.createElement('style');
  st.textContent = ':where(html){touch-action:pan-x pan-y;overscroll-behavior:none}:where(img,canvas,svg){-webkit-user-drag:none;-webkit-touch-callout:none}';
  document.head.appendChild(st);
  addEventListener('gesturestart', e => e.preventDefault(), { passive: false });   // 아이폰
})();

// 가로 전용: 휴대폰을 세로로 들면 "가로로 돌려 주세요"를 보여 준다 (<html data-rotate="any">인 화면은 세로도 된다)
(function rotateGuard() {
  if (document.documentElement.dataset.rotate === 'any') return;
  const add = () => {
    if (document.getElementById('rotate')) return;
    const st = document.createElement('style');
    st.textContent = `#rotate{position:fixed;inset:0;z-index:9999;display:none;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:#2b4a3c;color:#fffaf0;font-family:Maple,sans-serif;text-align:center;padding:24px}
#rotate .ph{width:70px;height:116px;border:5px solid #fffaf0;border-radius:14px;position:relative;animation:rot 1.8s ease-in-out infinite}
#rotate .ph::after{content:'';position:absolute;left:50%;bottom:8px;width:14px;height:4px;margin-left:-7px;border-radius:2px;background:#fffaf0}
#rotate b{font-size:24px;font-weight:400}#rotate small{font-family:MapleL,sans-serif;font-size:14px;opacity:.85}
#rotate.insta b{font-size:21px}#rotate ol{margin:0;padding:0;list-style:none;counter-reset:n;display:grid;gap:10px;text-align:left;font-size:16px}
#rotate li{counter-increment:n;display:flex;align-items:center;flex-wrap:wrap;gap:5px}#rotate li::before{content:counter(n);width:26px;height:26px;margin-right:4px;border-radius:50%;display:grid;place-items:center;background:#fffaf0;color:#231c17;font-size:14px}
#rotate em{font-style:normal;color:#ffd23f}
#rotate .dots{position:absolute;top:calc(12px + env(safe-area-inset-top));right:14px;padding:4px 12px;border-radius:12px;background:#ffd23f;color:#231c17;font-size:20px;animation:up 1s ease-in-out infinite alternate}
#rotate .dots::before{content:'';position:absolute;right:16px;top:-9px;border:8px solid transparent;border-top:0;border-bottom-color:#ffd23f}
@keyframes up{to{transform:translateY(6px)}}
@keyframes rot{0%,30%{transform:rotate(0)}60%,100%{transform:rotate(-90deg)}}
@media (orientation:portrait) and (max-width:900px){#rotate{display:flex}}`;
    document.head.appendChild(st);
    const el = document.createElement('div'); el.id = 'rotate';
    el.innerHTML = '<div class="ph"></div><b>휴대폰을 가로로 돌려 주세요</b><small>양일 캠퍼스는 가로 화면으로 해요</small>';
    // 인스타그램 안에서 열면 폰을 돌려도 화면이 안 돌아간다 → 바깥 브라우저로 여는 법을 알려 준다
    if (/Instagram/i.test(navigator.userAgent)) {
      el.classList.add('insta');
      el.innerHTML = '<div class="dots">•••</div><b>인스타에서는 가로로 안 돌아가요</b><ol><li>오른쪽 위 <em>•••</em> 누르기</li><li><em>외부 브라우저에서 열기</em> 누르기</li><li>새로 열린 화면에서 폰을 가로로 돌리기</li></ol>';
    }
    document.body.appendChild(el);
    // 화면을 처음 누르면 (지원하는 폰에서) 가로로 고정해 본다
    const lock = () => { try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {}); } catch (e) {} };
    addEventListener('pointerdown', lock, { once: true });
  };
  if (document.body) add(); else addEventListener('DOMContentLoaded', add);
})();

// 설정 (그래픽 · 소리 크기 · 진동): 캠퍼스 메뉴의 설정 창에서 바꾸고, 세 화면이 같이 쓴다
const SETTINGS_KEY = 'yangil.kingdom.settings';
function getSettings() { let st = {}; try { st = JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {}; } catch (e) {} return Object.assign({ gfx: 'mid', music: 1, sfx: 1, buzz: true }, st); }
function setSettings(p) { const st = Object.assign(getSettings(), p); try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(st)); } catch (e) {} return st; }
// 진동: 중요한 순간에만 짧게 (지원하는 폰만)
const BUZZ = { levelup: [18, 40, 18], build: 25, fanfare: [20, 60, 30], break: 35, crit: 12, coin: 8, reveal: [30, 50, 30], boom: 20 };
function buzz(p) { try { if (getSettings().buzz && navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
addEventListener('DOMContentLoaded', () => {
  if (typeof KS === 'undefined' || KS.__buzz) return; KS.__buzz = true;
  const fx = KS.fx.bind(KS); KS.fx = name => { fx(name); if (BUZZ[name]) buzz(BUZZ[name]); };
});

// ───────── 돌파: 길을 막은 벽이 부서지고 다음 스테이지까지 길이 열린다 (전투 결과 · 팀 편성 지도가 같이 쓴다) ─────────
const BRK_KEY = 'yangil.kingdom.brk';
const calmMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// 벽돌 벽 (가운데 x, y · 크기 s)
function brickWall(x, y, s = 1, cls = '') {
  const C = ['#c8683f', '#b8552f', '#d97b4e'], out = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < (r % 2 ? 3 : 2); c++) {
    const w = r % 2 && c !== 1 ? 9 : 18, bx = r % 2 ? [-18, -9, 9][c] : [-18, 0][c];
    out.push(`<rect class="bk" x="${x + bx * s}" y="${y + (r * 12 - 30) * s}" width="${w * s}" height="${12 * s}" rx="${2 * s}" fill="${C[(r + c) % 3]}" stroke="#231c17" stroke-width="${2.4 * s}"/>`);
  }
  return `<g class="wall ${cls}">${out.join('')}</g>`;
}
function bustWall(wall, s = 1) {
  wall.querySelectorAll('.bk').forEach(b => {
    b.style.transformBox = 'fill-box'; b.style.transformOrigin = 'center';
    const dx = (50 + Math.random() * 130) * s, up = (30 + Math.random() * 90) * s, rot = (Math.random() - .3) * 900;
    b.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx * .55}px, ${-up}px) rotate(${rot * .5}deg)`, opacity: 1, offset: .4, easing: 'cubic-bezier(.4,0,1,.6)' }, { transform: `translate(${dx}px, ${120 * s}px) rotate(${rot}deg)`, opacity: 0 }], { duration: 750 + Math.random() * 250, easing: 'cubic-bezier(.1,.7,.4,1)', fill: 'forwards' });
  });
}
// 길이 st → st+1로 칠해진다
function paintRoad(p, dur = 500) { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: dur, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'both' }); }
// 전투에서 처음 깬 순간에 한 번 (누르면 넘어감)
function stageBreak({ title, sub, st, max, start = 1, unit = '' }, done) {
  if (!document.getElementById('brk-css')) {
    const c = document.createElement('style'); c.id = 'brk-css';
    c.textContent = `.brk{position:fixed;inset:0;z-index:70;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;background:rgba(27,46,38,.86);overflow:hidden;cursor:pointer;font-family:Maple,sans-serif}
.brk h2{margin:0;font-weight:400;font-size:clamp(40px,13vh,84px);line-height:1.1;color:#ffd23f;-webkit-text-stroke:10px #231c17;paint-order:stroke fill}
.brk p{margin:0;min-height:1.5em;font-size:clamp(16px,5vh,26px);color:#fffaf0}
.brk svg{width:min(94vw,980px);max-height:56vh;overflow:visible}
.brk .wh{position:absolute;inset:0;background:#fffaf0;opacity:0;pointer-events:none}`;
    document.head.appendChild(c);
  }
  const X = i => 80 + i * 130, Y = 110, last = st >= max, n = Math.min(5, max), k = st - start, xs = X(k), goal = last ? xs + 105 : X(k + 1), wx = (xs + goal) / 2, W = Math.max(X(n - 1), goal) + 80;
  const node = i => { const s = start + i, cl = s <= st, nx = s === st + 1; return `<g class="n${nx ? ' nx' : ''}"><circle cx="${X(i)}" cy="${Y}" r="30" fill="${cl ? '#fffaf0' : '#a9a08e'}" stroke="#231c17" stroke-width="5"/><text x="${X(i)}" y="${Y + 9}" text-anchor="middle" font-size="${unit ? 19 : 28}" fill="#231c17">${s}${unit}</text>${cl ? `<g class="fl${s === st ? ' now' : ''}"><path d="M${X(i)} ${Y - 32}v-40" stroke="#231c17" stroke-width="4"/><path d="M${X(i)} ${Y - 72}l28 10-28 10z" fill="#e5484d" stroke="#231c17" stroke-width="3"/></g>` : ''}</g>`; };
  const el = document.createElement('div'); el.className = 'brk';
  el.innerHTML = `<h2>${title}</h2><svg viewBox="0 0 ${W} 190" role="img" aria-label="${title}"><path d="M${X(0)} ${Y}H${W - 80}" stroke="#231c17" stroke-width="26" stroke-linecap="round"/><path d="M${X(0)} ${Y}H${W - 80}" stroke="#8d8573" stroke-width="16" stroke-linecap="round"/>${k ? `<path d="M${X(0)} ${Y}H${xs}" stroke="#ffd23f" stroke-width="16"/>` : ''}<path class="rd" d="M${xs} ${Y}H${goal}" stroke="#ffd23f" stroke-width="16"/>
    ${Array.from({ length: n }, (_, i) => node(i)).join('')}${last ? `<g class="n nx"><path d="M${goal} ${Y - 38}l11 24 26 3-19 18 5 26-23-13-23 13 5-26-19-18 26-3z" fill="#a9a08e" stroke="#231c17" stroke-width="5" stroke-linejoin="round"/></g>` : ''}
    ${brickWall(wx, Y - 6, 1.25)}<circle class="ball" cx="${xs}" cy="${Y}" r="17" fill="#fff3b0" stroke="#231c17" stroke-width="4"/></svg><p></p><i class="wh"></i>`;
  document.body.appendChild(el);
  const q = s => el.querySelector(s), T = [], at = (ms, f) => T.push(setTimeout(f, ms)), fx = n => { if (typeof KS !== 'undefined') KS.fx(n); };
  let ended = false; const end = () => { if (ended) return; ended = true; T.forEach(clearTimeout); el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' }); setTimeout(() => el.remove(), 180); done && done(); };
  el.onclick = end;
  const opened = () => { q('.ball').remove(); q('p').textContent = sub; const nx = q('.nx'); if (nx) nx.firstElementChild.setAttribute('fill', '#ffd23f'); };
  if (calmMotion()) { q('.wall').remove(); opened(); at(1800, end); return el; }
  const rd = q('.rd'); rd.style.visibility = 'hidden';
  const box = e => { e.style.transformBox = 'fill-box'; e.style.transformOrigin = 'center'; return e; };
  q('h2').animate([{ transform: 'scale(2.4)', opacity: 0 }, { transform: 'scale(.94)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 380, easing: 'ease-in' });
  const fl = box(q('.fl.now')); fl.style.transformOrigin = '0 100%'; fl.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.25)', offset: .7 }, { transform: 'none' }], { duration: 350, delay: 200, fill: 'backwards' });
  // 두 번 들이받고 세 번째에 뚫는다
  const D = wx - xs - 38, ball = q('.ball'), svg = q('svg');
  ball.animate([{ transform: 'none' }, { transform: `translateX(${D}px)`, offset: .3, easing: 'ease-out' }, { transform: `translateX(${D * .45}px)`, offset: .5, easing: 'ease-in' }, { transform: `translateX(${D}px)`, offset: .68, easing: 'ease-out' }, { transform: `translateX(${D * .2}px)`, offset: .86, easing: 'cubic-bezier(.7,0,1,.6)' }, { transform: `translateX(${D}px)` }], { duration: 1000, delay: 350, easing: 'ease-in', fill: 'forwards' });
  const jolt = a => { q('.wall').animate([{ transform: 'none' }, { transform: `translateX(${a}px)` }, { transform: `translateX(${-a / 2}px)` }, { transform: 'none' }], { duration: 160 }); fx('hit'); };
  at(650, () => jolt(5)); at(1030, () => jolt(9));
  at(1350, () => {
    fx('break'); bustWall(q('.wall'), 1.5); q('.wh').animate([{ opacity: .85 }, { opacity: 0 }], { duration: 320 });
    svg.animate([0, 9, -8, 6, -4, 2, 0].map((d, i) => ({ transform: `translate(${d}px, ${i % 2 ? -d / 2 : d / 2}px)` })), { duration: 380 });
    ball.animate([{ transform: `translateX(${D}px)` }, { transform: `translateX(${goal - xs}px)` }], { duration: 420, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' });
    rd.style.visibility = ''; paintRoad(rd, 420);
  });
  at(1770, () => { opened(); fx('fanfare'); const nx = q('.nx'); if (nx) box(nx).animate([{ transform: 'scale(.7)' }, { transform: 'scale(1.35)', offset: .45 }, { transform: 'none' }], { duration: 420 }); });
  at(3000, end);
  return el;
}

/* ───────── 빠른 튜토리얼: 기능이 처음 나오는 순간 한 줄 말풍선 (한 번만 · 탭하면 사라짐 · 다시 안 보기) ───────── */
const TIPS_KEY = 'yangil.kingdom.tips', TIPS_OFF = 'yangil.kingdom.tipsoff';
const tipsSeen = () => { try { return JSON.parse(localStorage.getItem(TIPS_KEY)) || {}; } catch (e) { return {}; } };
const tipsOff = () => { try { return localStorage.getItem(TIPS_OFF) === '1'; } catch (e) { return false; } };
const COACH = { q: [], on: null };
// target: 요소 또는 {x, y}(화면 좌표). 띄우면 true
function coach(key, html, target) {
  if (tipsOff()) return false; const seen = tipsSeen(); if (seen[key] || COACH.q.some(c => c.key === key) || (COACH.on && COACH.on.key === key)) return false;
  if (target && target.getBoundingClientRect) { const r = target.getBoundingClientRect(); if (!r.width && !r.height) return false; }
  seen[key] = 1; try { localStorage.setItem(TIPS_KEY, JSON.stringify(seen)); } catch (e) {}
  COACH.q.push({ key, html, target }); if (!COACH.on) coachNext(); return true;
}
function coachNext() {
  const c = COACH.q.shift(); COACH.on = c || null; if (!c) return;
  if (!document.getElementById('coach-css')) { const st = document.createElement('style'); st.id = 'coach-css'; st.textContent = `.coach{position:fixed;z-index:95;max-width:260px;padding:8px 12px 6px;background:#fffaf0;border:2.5px solid #231c17;border-radius:12px;box-shadow:0 3px 0 #231c17;font:13px/1.45 MapleL,sans-serif;color:#231c17;animation:coIn2 .22s cubic-bezier(.22,1,.36,1);pointer-events:auto}.coach b{font-family:Maple,sans-serif;font-weight:normal}.coach::after{content:'';position:absolute;left:var(--ax,50%);width:12px;height:12px;background:#fffaf0;border:2.5px solid #231c17;transform:translateX(-50%) rotate(45deg)}.coach.up::after{bottom:-8px;border-top:0;border-left:0}.coach.down::after{top:-8px;border-bottom:0;border-right:0}.coach .co-off{display:block;margin-top:4px;font-size:11px;color:#7b7266;text-decoration:underline;background:none;border:0;padding:0;cursor:pointer;font-family:MapleL,sans-serif}.coach-ring{position:fixed;z-index:94;border:3px solid #ffd23f;border-radius:12px;pointer-events:none;animation:coRing 1s ease-in-out infinite alternate}@keyframes coIn2{from{opacity:0;transform:translateY(6px)}}@keyframes coRing{to{box-shadow:0 0 0 6px rgba(255,210,63,.35)}}`; document.head.appendChild(st); }
  let r; if (c.target && c.target.getBoundingClientRect) r = c.target.getBoundingClientRect(); else if (c.target) r = { left: c.target.x - 2, right: c.target.x + 2, top: c.target.y - 2, bottom: c.target.y + 2, width: 4, height: 4 }; else r = { left: innerWidth / 2, right: innerWidth / 2, top: innerHeight / 2, bottom: innerHeight / 2, width: 0, height: 0 };
  const el = document.createElement('div'); el.className = 'coach'; el.innerHTML = `${c.html}<button class="co-off">도움말 다시 안 보기</button>`; document.body.appendChild(el);
  let ring = null; if (c.target && c.target.getBoundingClientRect && r.width < innerWidth * .9) { ring = document.createElement('div'); ring.className = 'coach-ring'; Object.assign(ring.style, { left: r.left - 4 + 'px', top: r.top - 4 + 'px', width: r.width + 8 + 'px', height: r.height + 8 + 'px' }); document.body.appendChild(ring); }
  const w = el.offsetWidth, h = el.offsetHeight, cx = (r.left + r.right) / 2, up = r.top - h - 14 > 8;
  const left = Math.max(8, Math.min(innerWidth - w - 8, cx - w / 2)); el.style.left = left + 'px'; el.style.top = (up ? r.top - h - 14 : Math.min(innerHeight - h - 8, r.bottom + 14)) + 'px';
  el.classList.add(up ? 'up' : 'down'); el.style.setProperty('--ax', Math.max(14, Math.min(w - 14, cx - left)) + 'px');
  if (typeof KS !== 'undefined') KS.fx('tip');
  let done = false; const close = () => { if (done) return; done = true; el.remove(); ring && ring.remove(); removeEventListener('pointerdown', onAny, true); setTimeout(coachNext, 150); };
  const onAny = e => { if (e.target.closest && e.target.closest('.co-off')) { try { localStorage.setItem(TIPS_OFF, '1'); } catch (er) {} COACH.q.length = 0; } close(); };
  setTimeout(() => addEventListener('pointerdown', onAny, true), 250); setTimeout(close, 4200);
}

// 게임 파일 저장(서비스 워커): 두 번째부터 빨리 켜지고, 인터넷이 약해도 돌아간다 (https에서만)
if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => { navigator.serviceWorker.register('sw.js', { scope: './' }).catch(() => {}); });
