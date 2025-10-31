const productsTemp = [
    {
      id: 1,
      name: "iPhone 15 Pro",
      price: 45990,
      image: "https://avatars.mds.yandex.net/get-mpic/12390410/2a000001921eb1e965265a7ba5b333a5882a/orig",
      description: "Новейший смартфон Apple с продвинутой камерой",
      stock_quantity: 50
    },
    {
      id: 2,
      name: "Macbook Air",
      price: 89990,
      image: "https://avatars.mds.yandex.net/get-mpic/7467475/2a0000018a85505b6c16f126d2184511289c/orig",
      description: "Легкий и мощный ноутбук для работы и творчества",
      stock_quantity: 30
    },
    {
      id: 3,
      name: "Наушники Sony",
      price: 64990,
      image: "https://img.mvideo.ru/Pdb/50038495b.jpg",
      description: "Беспроводные наушники с шумоподавлением",
      stock_quantity: 100
    },
    {
      id: 4,
      name: "Apple Watch",
      price: 78990,
      image: "https://avatars.mds.yandex.net/i?id=15d2f0b844b2a1374ea229d51a7b37fa_l-15406506-images-thumbs&n=13",
      description: "Умные часы с функциями здоровья и фитнеса",
      stock_quantity: 25
    },
    {
      id: 5,
      name: "iPad Air",
      price: 54990,
      image: "https://avatars.mds.yandex.net/i?id=775c52f0e3f051e9086455d659bcc591_l-4290022-images-thumbs&n=13",
      description: "Планшет для работы и развлечений",
      stock_quantity: 40
    },
    {
      id: 6,
      name: "Наушники Apple AirPods",
      price: 19990,
      image: "https://avatars.mds.yandex.net/i?id=39e76f7a6343481e58ccc02c5213c38640d6d986-5883552-images-thumbs&n=13",
      description: "Беспроводные наушники с премиум звуком",
      stock_quantity: 75
    }
  ];


export function getAllProducts(){
    return productsTemp;

}