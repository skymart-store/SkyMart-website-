import { Product } from '../types';

export const HERO_BANNER_IMAGE = '/src/assets/images/hero_skymart_market_1797056248706.jpg';

export const PRODUCT_IMAGE_PRESETS = [
  {
    labelEn: 'Fresh Organic Produce Basket',
    labelBn: 'তাজা সবজি ও ফলের ঝুড়ি',
    value: '/src/assets/images/grocery_fresh_produce_1797056247361.jpg',
  },
  {
    labelEn: 'Basmati Rice & Cold-Pressed Mustard Oil',
    labelBn: 'বাসমতি চাল ও খাঁটি সরিষার তেল',
    value: '/src/assets/images/grocery_basmati_oil_1797056249039.jpg',
  },
  {
    labelEn: 'Darjeeling First Flush Tea & Sundarbans Honey',
    labelBn: 'দার্জিলিং চা ও সুন্দরবনের মধু',
    value: '/src/assets/images/grocery_darjeeling_honey_1797056249870.jpg',
  },
  {
    labelEn: 'Indigo Handloom Cotton Kurta',
    labelBn: 'ইন্ডিগো হ্যান্ডলুম সুতির কুর্তা',
    value: '/src/assets/images/clothes_cotton_kurta_1797056249440.jpg',
  },
  {
    labelEn: 'Sage Pure Linen Casual Shirt',
    labelBn: 'সেজ-অলিভ খাঁটি লিনেন শার্ট',
    value: '/src/assets/images/clothes_linen_shirt_1797056250554.jpg',
  },
  {
    labelEn: 'Artisanal Jamdani Cotton Drape (Illustration)',
    labelBn: 'তাঁতের জামদানি কটন ওড়না (চিত্র)',
    value: 'svg:jamdani-stole',
  },
];

export const STARTER_CATALOG: Product[] = [
  {
    id: 'skymart-grocery-produce-box',
    nameEn: 'Farm-Fresh Seasonal Produce Box',
    nameBn: 'তাজা মৌসুমি সবজি ও ফলের বক্স',
    descriptionEn:
      'Morning-harvested leafy spinach, vine tomatoes, green chilies, and sweet ripe mangoes curated for daily kitchen cooking.',
    descriptionBn:
      'সকালের বাছাই করা টাটকা পালং শাক, লাল টমেটো, কাঁচা মরিচ এবং মিষ্টি পাকা আম প্রতিদিনের রান্নার জন্য।',
    category: 'grocery',
    price: 280,
    unitEn: '2.5 kg Box',
    unitBn: '২.৫ কেজি বক্স',
    imageUrl: '/src/assets/images/grocery_fresh_produce_1797056247361.jpg',
    stock: 42,
    inStock: true,
    featured: true,
    variants: ['2.5 kg Box', '5 kg Family Box'],
  },
  {
    id: 'skymart-grocery-basmati-oil',
    nameEn: 'Aged Basmati Rice & Mustard Oil Combo',
    nameBn: 'বাসমতি চাল ও খাঁটি সরিষার তেল কম্বো',
    descriptionEn:
      'Extra-long-grain aromatic aged basmati rice paired with cold-pressed kachi ghani mustard oil and whole green cardamom.',
    descriptionBn:
      'সুগন্ধি দীর্ঘ দানার বাসমতি চালের সাথে খাঁটি কাঁচি ঘানি সরিষার তেল ও সবুজ এলাচ।',
    category: 'grocery',
    price: 460,
    unitEn: '1 kg + 500 ml',
    unitBn: '১ কেজি + ৫০০ মিলি',
    imageUrl: '/src/assets/images/grocery_basmati_oil_1797056249039.jpg',
    stock: 30,
    inStock: true,
    featured: true,
    variants: ['1 kg + 500 ml', '2 kg + 1 L'],
  },
  {
    id: 'skymart-grocery-tea-honey',
    nameEn: 'Darjeeling First Flush Tea & Forest Honey',
    nameBn: 'দার্জিলিং ফার্স্ট ফ্লাশ চা ও সুন্দরবনের মধু',
    descriptionEn:
      'Single-origin loose-leaf Darjeeling tea tin paired with raw, unfiltered Sundarbans wildflower forest honey.',
    descriptionBn:
      'খাঁটি দার্জিলিং পাতা চা এবং প্রাকৃতিক সুন্দরবনের অপরিশোধিত বুনো ফুলের মধু।',
    category: 'grocery',
    price: 540,
    unitEn: '100 g + 350 g',
    unitBn: '১০০ গ্রাম + ৩৫০ গ্রাম',
    imageUrl: '/src/assets/images/grocery_darjeeling_honey_1797056249870.jpg',
    stock: 25,
    inStock: true,
    featured: false,
    variants: ['Combo Set', 'Tea Tin Only (100 g)'],
  },
  {
    id: 'skymart-clothes-indigo-kurta',
    nameEn: 'Indigo Handloom Check Cotton Kurta',
    nameBn: 'ইন্ডিগো হ্যান্ডলুম চেক সুতির কুর্তা',
    descriptionEn:
      'Breathable hand-spun Bengal cotton kurta in classic indigo check with coconut-shell buttons and mandarin collar.',
    descriptionBn:
      'হাতে বোনা আরামদায়ক বাংলার সুতির কুর্তা, ক্লাসিক ইন্ডিগো চেক ও নারকেল কাঠের বোতামসহ।',
    category: 'clothes',
    price: 1190,
    unitEn: '100% Handloom Cotton',
    unitBn: '১০০% হ্যান্ডলুম সুতি',
    imageUrl: '/src/assets/images/clothes_cotton_kurta_1797056249440.jpg',
    stock: 18,
    inStock: true,
    featured: true,
    variants: ['S', 'M', 'L', 'XL'],
  },
  {
    id: 'skymart-clothes-sage-linen-shirt',
    nameEn: 'Sage Olive Tailored Linen Shirt',
    nameBn: 'সেজ-অলিভ খাঁটি লিনেন শার্ট',
    descriptionEn:
      'Relaxed everyday pure linen overshirt with dual chest pockets, pre-washed for effortless drape in humid weather.',
    descriptionBn:
      'গরম ও আর্দ্র আবহাওয়ার জন্য উপযোগী খাঁটি লিনেনের আরামদায়ক শার্ট, ডুয়াল পকেটসহ।',
    category: 'clothes',
    price: 1450,
    unitEn: 'Pure European Linen',
    unitBn: 'খাঁটি লিনেন কাপড়',
    imageUrl: '/src/assets/images/clothes_linen_shirt_1797056250554.jpg',
    stock: 15,
    inStock: true,
    featured: true,
    variants: ['S', 'M', 'L', 'XL'],
  },
  {
    id: 'skymart-clothes-jamdani-stole',
    nameEn: 'Dhakai Jamdani Weave Cotton Stole',
    nameBn: 'ঢাকাই জামদানি নকশার সুতির ওড়না',
    descriptionEn:
      'Lightweight fine-count cotton stole featuring traditional geometric Jamdani motifs in warm terracotta and ivory.',
    descriptionBn:
      'ঐতিহ্যবাহী জ্যামিতিক জামদানি নকশায় বোনা হালকা ও সূক্ষ্ম সুতির ওড়না।',
    category: 'clothes',
    price: 890,
    unitEn: '2.2 m × 0.75 m',
    unitBn: '২.২ মি × ০.৭৫ মি',
    imageUrl: 'svg:jamdani-stole',
    stock: 22,
    inStock: true,
    featured: false,
    variants: ['Terracotta & Ivory', 'Indigo & Chalk'],
  },
];
