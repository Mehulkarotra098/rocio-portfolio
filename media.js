// Every photo and video is Rocío's own, from her portfolio. Until the re-encoded copies are in media/ (SELF = true),
// they load from her Canva site at original quality.
window.SELF = false;
(() => {
  const C = 'https://rosioailen.my.canva.site/_assets/';
  const PNG = new Set(['70e2f651d104be8d99e285ae268bb34d', 'b6f04ce6744aa0b007fc0c2cb2824031', '78b5f14df32487f4f5f0ac1126e516d3', '3377016af2d7bf32491bf58d266abfa9', 'e964fcd38add1a2174063a8b72f82e31',
    '85ad04fdda2a6c6c49adf316ec14620c', '810d0ed6029894ab5681eee320e7a0a6', 'cbf40b51d3ee4a98c6c1ffef26118e2b', 'ce7a2a21d6b1f70c67ddb83fe5be1980']);
  const STILL = new Set(['3037cabd100c1117146d5d392aca9cba', '87f6a32914d0a409002a71bb9ec40008', '2fbcebca3fbf66523147fec50dbca2fe', '490ed375c3fa2d0ea45fc3efa51fa32c', '8c27d1e0b257809fb30e96c2f1023146']);
  window.MEDIA = {
    vid: (id) => (SELF ? `media/v/${id}.mp4` : `${C}video/${id}.mp4`),
    poster: (id) => (SELF ? `media/v/${id}.jpg` : ''),
    img: (id) => (SELF ? `media/p/${id}.webp` : `${C}${STILL.has(id) ? 'video' : 'media'}/${id}.${PNG.has(id) ? 'png' : 'jpg'}`),
  };
})();
window.STORY = [
  { p: 'b9fa7bd6a1a314375e7580733694879d', es: 'Viajes', en: 'Travel' },
  { v: 'dd4bdfd7fb80710dc5923432eeaae1d4', es: 'Moda', en: 'Fashion' },
  { p: 'f415c4b0580e068a293f0aa3a5816722', es: 'Lifestyle', en: 'Lifestyle' },
  { v: '910fc93c3149e99c10f12a4b22a7fabf', es: 'Beauty', en: 'Beauty' },
  { p: '466e58814dd07092940a8179eadc8c33', es: 'Hola!', en: 'Hi!' },
];
window.WORK = [
  { k: 'moda', es: 'Moda', en: 'Fashion', brands: ['Lulu Martins', 'Mercado Libre Moda', 'Viamo', 'Adidas'],
    v: ['1d1013c8a6b09a61c228074cc542a7db', 'dd4bdfd7fb80710dc5923432eeaae1d4', '4d06aa54ce030c6e0230d1ba1cb17c07', '0256e32a8161a8901bb61c3fb0a74ffd'] },
  { k: 'story', es: 'Storytelling', en: 'Storytelling', brands: ['FarmaOnline', 'Dove', 'BBVA', 'Buenos Aires Ciudad'],
    v: ['a4e5ba24d0c33b18e5da06011893f051', '513606b2fef49caef2ed99a1896f7b30'] },
  { k: 'viajes', es: 'Viajes', en: 'Travel', brands: ['ViajareSIM', 'Almundo', 'Hostelworld', 'Atacama Connection'],
    v: ['79d98a5bef530346f9f8215da7aae3cd', '877eb734f1dbc3d99394ec957fa9f8a4', '5f73a023ed4671a2395d288f7b02db95', '68e422b3762d108cbd7fe54e4a114e39'] },
  { k: 'tech', es: 'Tech', en: 'Tech', brands: ['BeloApp', 'Mercado Libre', 'Banco Macro', 'Club La Nación'],
    v: ['d45dbb3e77d67232ccb18a2207b3484b', '2226ae91978df7fc42dd9386aca50e57', '79d978d593c6ceacf56a4d8632997cef', '887ccc78c5455c619a4641e7ca1ce34d'] },
  { k: 'beauty', es: 'Beauty', en: 'Beauty', brands: ['FarmaOnline', 'Marc Jacobs', 'Cher Beauty', 'Adermicina'],
    v: ['910fc93c3149e99c10f12a4b22a7fabf', 'b287c60bfe3f4ffc4d4c7c1446befabf', '3a6d8a5299d8020eee1f9ce26717480a', '8847924082d54ac1db6ce58ed3a2d87e'] },
  { k: 'life', es: 'Lifestyle', en: 'Lifestyle', brands: ['Dove', 'PedidosYa', 'Instax', 'Filgo', 'Todomoda', 'Casa Gourmet', 'Plusbelle', 'Musimundo', 'DIA'],
    v: ['d317258c909915d214c164e3911606b7', 'b66a790fcc3dca092dd864faaa14eccf', 'a287f391def7db30a118f91e20b57eea', 'cffd5e8f6343ca1f67c47484056b17d1', 'bf7debece94ed7f55329d87b234630c4', 'e48eab0d55e296084679ba5cad6b8e3a', '71983a6e1a02813324f57d585c3a70c8'] },
  { k: 'hogar', es: 'Hogar', en: 'Home', brands: ['Moulinex', 'Cif'],
    v: ['c0bbf809996ef6b2cb4180dc3eb6b133', '231f64c1f2536ca804779d0b22cd93ed', 'a7b0df7cf57c10c87170af92a48fb201'] },
];
window.PHOTOS = ['70e2f651d104be8d99e285ae268bb34d', 'd421310b5b5058fcd6768ac6bcf9c9e1', 'b6f04ce6744aa0b007fc0c2cb2824031', '8d115877e493518d8d75f39e3dda1ea9',
  '78b5f14df32487f4f5f0ac1126e516d3', 'e0f8e528db63eb542054270f0788fffb', '3377016af2d7bf32491bf58d266abfa9', 'a5158f5df46f29e65f58cd68c250103a',
  'e964fcd38add1a2174063a8b72f82e31', 'af0da33d375e02f418555a4bc4372511', '85ad04fdda2a6c6c49adf316ec14620c', '810d0ed6029894ab5681eee320e7a0a6',
  'cbf40b51d3ee4a98c6c1ffef26118e2b', 'ce7a2a21d6b1f70c67ddb83fe5be1980', '3037cabd100c1117146d5d392aca9cba', '87f6a32914d0a409002a71bb9ec40008',
  '2fbcebca3fbf66523147fec50dbca2fe', '490ed375c3fa2d0ea45fc3efa51fa32c', '8c27d1e0b257809fb30e96c2f1023146'];
window.AVATAR = '466e58814dd07092940a8179eadc8c33';
