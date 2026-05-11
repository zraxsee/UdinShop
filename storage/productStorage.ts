import AsyncStorage from "@react-native-async-storage/async-storage";

const PRODUCT_KEY = "product_data_v4";

export interface Product {
  id: string;
  name: string;
  stock: number;
  price: number;
  image: string;
  desc?: string;
  category?: string;
}

export const loadProducts = async (): Promise<Product[]> => {
  try {
    const data = await AsyncStorage.getItem(PRODUCT_KEY);
    if (data) {
      return JSON.parse(data);
    }
    // Initial dummy data
    const initialData: Product[] = [
      {
        id: "1",
        name: "Sepatu Nike Air",
        stock: 12,
        price: 1250000,
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=400",
        desc: "Sepatu lari kualitas premium dengan teknologi bantalan udara.",
        category: "Sepatu"
      },
      {
        id: "2",
        name: "Tas Ransel Adidas",
        stock: 8,
        price: 450000,
        image: "https://images.unsplash.com/photo-1553062407-98eeb14c3062?auto=format&fit=crop&q=80&w=400",
        desc: "Tas ransel tahan air cocok untuk sekolah maupun mendaki.",
        category: "Tas"
      },
      {
        id: "3",
        name: "Jam Tangan Casio",
        stock: 5,
        price: 850000,
        image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&q=80&w=400",
        desc: "Jam tangan analog klasik dengan strap kulit asli.",
        category: "Aksesoris"
      },
      {
        id: "4",
        name: "Kemeja Flanel Kotak",
        stock: 20,
        price: 185000,
        image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&q=80&w=400",
        desc: "Kemeja flanel lembut dan nyaman untuk gaya kasual.",
        category: "Baju"
      },
      {
        id: "5",
        name: "Celana Chino Slim Fit",
        stock: 15,
        price: 225000,
        image: "https://images.unsplash.com/photo-1624371414361-e6e0ea2c6512?auto=format&fit=crop&q=80&w=400",
        desc: "Celana chino dengan bahan stretch yang nyaman dipakai seharian.",
        category: "Celana"
      },
      {
        id: "6",
        name: "Laptop Asus Vivobook",
        stock: 3,
        price: 8500000,
        image: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&q=80&w=400",
        desc: "Laptop tipis dan ringan untuk produktivitas maksimal.",
        category: "Elektronik"
      },
      {
        id: "7",
        name: "Smartwatch Xiaomi",
        stock: 10,
        price: 550000,
        image: "https://images.unsplash.com/photo-1508685096489-7aac29145fe4?auto=format&fit=crop&q=80&w=400",
        desc: "Smartwatch fitur lengkap untuk memantau kesehatan Anda.",
        category: "Elektronik"
      },
      {
        id: "8",
        name: "Hoodie Oversize",
        stock: 25,
        price: 250000,
        image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&q=80&w=400",
        desc: "Hoodie tebal dengan potongan oversize yang trendy.",
        category: "Baju"
      },
      {
        id: "9",
        name: "Skincare Serum Vitamin C",
        stock: 30,
        price: 120000,
        image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&q=80&w=400",
        desc: "Serum pencerah wajah dengan kandungan vitamin C murni.",
        category: "Kecantikan"
      },
      {
        id: "10",
        name: "Matras Yoga",
        stock: 12,
        price: 150000,
        image: "https://images.unsplash.com/photo-1592432676556-38174f0794a2?auto=format&fit=crop&q=80&w=400",
        desc: "Matras yoga anti-slip untuk latihan harian Anda.",
        category: "Olahraga"
      },
      {
        id: "11",
        name: "Headphone Sony WH-1000XM4",
        stock: 5,
        price: 3500000,
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=400",
        desc: "Headphone dengan noise cancelling terbaik di kelasnya.",
        category: "Elektronik"
      },
      {
        id: "12",
        name: "Keyboard Mechanical Keychron",
        stock: 7,
        price: 1200000,
        image: "https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?auto=format&fit=crop&q=80&w=400",
        desc: "Keyboard mekanik nirkabel untuk pengalaman mengetik terbaik.",
        category: "Elektronik"
      },
      {
        id: "13",
        name: "T-Shirt Uniqlo Airism",
        stock: 50,
        price: 149000,
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&q=80&w=400",
        desc: "Kaos teknologi Airism yang sejuk dan nyaman.",
        category: "Baju"
      },
      {
        id: "14",
        name: "Jeans Levis 501",
        stock: 15,
        price: 999000,
        image: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&q=80&w=400",
        desc: "Celana jeans legendaris dengan potongan straight fit.",
        category: "Celana"
      },
      {
        id: "15",
        name: "Sepatu Adidas Ultraboost",
        stock: 10,
        price: 2800000,
        image: "https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?auto=format&fit=crop&q=80&w=400",
        desc: "Sepatu lari dengan energi balik maksimal.",
        category: "Sepatu"
      },
      {
        id: "16",
        name: "Sunscreen Azarine",
        stock: 40,
        price: 650000,
        image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&q=80&w=400",
        desc: "Sunscreen gel ringan untuk perlindungan maksimal.",
        category: "Kecantikan"
      },
      {
        id: "17",
        name: "Tas Selempang Eiger",
        stock: 20,
        price: 250000,
        image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&q=80&w=400",
        desc: "Tas selempang tangguh untuk kegiatan outdoor.",
        category: "Tas"
      },
      {
        id: "18",
        name: "Botol Minum Corkcicle",
        stock: 12,
        price: 650000,
        image: "https://images.unsplash.com/photo-1602143393494-721d00304575?auto=format&fit=crop&q=80&w=400",
        desc: "Botol minum stylish yang menjaga suhu air tetap dingin.",
        category: "Rumah Tangga"
      },
      {
        id: "19",
        name: "Lampu Meja Philips",
        stock: 15,
        price: 350000,
        image: "https://images.unsplash.com/photo-1534073828943-f801091bb18c?auto=format&fit=crop&q=80&w=400",
        desc: "Lampu meja belajar dengan cahaya yang nyaman di mata.",
        category: "Rumah Tangga"
      },
      {
        id: "20",
        name: "Kamera FujiFilm X-T4",
        stock: 2,
        price: 21000000,
        image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&q=80&w=400",
        desc: "Kamera mirrorless profesional untuk foto dan video.",
        category: "Elektronik"
      },
      {
        id: "21",
        name: "Rak Sepatu Minimalis",
        stock: 10,
        price: 180000,
        image: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&q=80&w=400",
        desc: "Rak sepatu kayu minimalis untuk rumah Anda.",
        category: "Rumah Tangga"
      },
      {
        id: "22",
        name: "Parfum Jo Malone",
        stock: 8,
        price: 1850000,
        image: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&q=80&w=400",
        desc: "Parfum dengan aroma elegan dan tahan lama.",
        category: "Kecantikan"
      },
      {
        id: "23",
        name: "Set Piring Keramik",
        stock: 15,
        price: 450000,
        image: "https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&q=80&w=400",
        desc: "Satu set piring keramik cantik untuk makan malam.",
        category: "Rumah Tangga"
      },
      {
        id: "24",
        name: "Dumbbell Set 10kg",
        stock: 10,
        price: 350000,
        image: "https://images.unsplash.com/photo-1583454110551-21f2fa2ec617?auto=format&fit=crop&q=80&w=400",
        desc: "Satu set dumbbell untuk latihan beban di rumah.",
        category: "Olahraga"
      },
      {
        id: "25",
        name: "Blender Sharp",
        stock: 12,
        price: 450000,
        image: "https://images.unsplash.com/photo-1570222094114-d054a817e56b?auto=format&fit=crop&q=80&w=400",
        desc: "Blender bertenaga untuk membuat jus dan smoothie.",
        category: "Rumah Tangga"
      },
      {
        id: "26",
        name: "Jaket Denim Levi's",
        stock: 10,
        price: 1200000,
        image: "https://images.unsplash.com/photo-1576871337622-983ef3c17c86?auto=format&fit=crop&q=80&w=400",
        desc: "Jaket denim klasik yang tak lekang oleh waktu.",
        category: "Baju"
      },
      {
        id: "27",
        name: "Mouse Gaming Logitech G502",
        stock: 15,
        price: 750000,
        image: "https://images.unsplash.com/photo-1527814732934-94a1d5019385?auto=format&fit=crop&q=80&w=400",
        desc: "Mouse gaming dengan sensor paling akurat.",
        category: "Elektronik"
      },
      {
        id: "28",
        name: "Powerbank Anker 20000mAh",
        stock: 20,
        price: 650000,
        image: "https://images.unsplash.com/photo-1609091839697-5c1411b45394?auto=format&fit=crop&q=80&w=400",
        desc: "Powerbank kapasitas besar dengan pengisian cepat.",
        category: "Elektronik"
      },
      {
        id: "29",
        name: "Hair Dryer Dyson",
        stock: 5,
        price: 6500000,
        image: "https://images.unsplash.com/photo-1522338242992-e1a54906a8da?auto=format&fit=crop&q=80&w=400",
        desc: "Pengering rambut premium untuk hasil salon di rumah.",
        category: "Kecantikan"
      },
      {
        id: "30",
        name: "Koper Samsonite",
        stock: 5,
        price: 4500000,
        image: "https://images.unsplash.com/photo-1565026073747-483e93a0c5bb?auto=format&fit=crop&q=80&w=400",
        desc: "Koper tangguh dan ringan untuk perjalanan jauh.",
        category: "Tas"
      }
    ];
    await saveProducts(initialData);
    return initialData;
  } catch (error) {
    console.error("Failed to load products:", error);
    return [];
  }
};

export const saveProducts = async (products: Product[]) => {
  try {
    await AsyncStorage.setItem(PRODUCT_KEY, JSON.stringify(products));
  } catch (error) {
    console.error("Failed to save products:", error);
  }
};

export const addProduct = async (product: Omit<Product, "id">) => {
  const products = await loadProducts();
  const newProduct = { ...product, id: Date.now().toString() };
  products.push(newProduct);
  await saveProducts(products);
  return newProduct;
};

export const deleteProduct = async (id: string) => {
  const products = await loadProducts();
  const filtered = products.filter(p => p.id !== id);
  await saveProducts(filtered);
};
