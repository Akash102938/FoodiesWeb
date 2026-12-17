import React, { useEffect, useState } from 'react';
import { cardData, additionalData, addButtonBase, addButtonHover, commonTransition } from '../../assets/dummydata';
import { useCart } from '../../CartContext/CartContext.jsx';
import { FaStar, FaHeart, FaPlus, FaFire } from 'react-icons/fa';
import { HiMinus, HiPlus } from "react-icons/hi";
import FloatingParticle from '../FloatingParticle/FloatingParticle.jsx';
import fallbackImage from '../../assets/AboutImage.png';
import axios from 'axios';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'https://foodiesweb-1.onrender.com').replace(/\/$/, '');
const MENU_CACHE_KEY = 'foodies-special-menu';

const previewItems = [...cardData, ...additionalData].map(item => ({
  ...item,
  _id: `preview-${item.id}`,
  name: item.title,
  imageUrl: item.image,
  price: Number(item.price.replace(/[^\d.]/g, '')),
  isPreview: true,
}));

const getCachedItems = () => {
  try {
    const cached = JSON.parse(localStorage.getItem(MENU_CACHE_KEY));
    return Array.isArray(cached) && cached.length ? cached : previewItems;
  } catch {
    return previewItems;
  }
};

function SpecialOffer() {
  const [showAll, setShowAll] = useState(false);
  const [items, setItems] = useState(getCachedItems);
  const { addToCart, updateQuantity, removeFromCart, cartItems } = useCart();

  // FETCH MENU FROM BACKEND
  useEffect(() => {
    axios
      .get(`${API_BASE_URL}/api/items`, { timeout: 15000 })
      .then(res => {
        const menuItems = res.data.items ?? res.data;
        if (Array.isArray(menuItems) && menuItems.length) {
          setItems(menuItems);
          localStorage.setItem(MENU_CACHE_KEY, JSON.stringify(menuItems));
        }
      })
      .catch(err => console.error(err));
  }, []);

  const displayList = Array.isArray(items) ? items.slice(0, showAll ? 8 : 4) : [];

  const handleAddToCart = (item) => {
    const token = localStorage.getItem("authToken");

    if (!token) {
      window.location.href = "/login"; // 🔥 Redirect to login
      return;
    }

    addToCart(item, 1);
  };

  return (
    <div className="bg-gradient-to-b from-[#1a1212] to-[#2a1e1e] text-white py-16 px-4 font-[poppons]">
      <div className="max-w-7xl mx-auto">
        
        {/* TITLE */}
        <div className="text-center mb-14">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-amber-400 to-red-500 bg-clip-text text-transparent font-[Playfair_Display] italic">
            Today's <span className="text-stroke-gold">Special</span> Offers
          </h1>
          <p className="text-lg text-gray-300 max-w-3xl mx-auto tracking-wider">
            Savor the extraordinary with our culinary masterpieces crafted to perfection
          </p>
        </div>

        {/* PRODUCT GRID */}
        <div className="grid grid-cols-1 sm:grid-cols md:grid-cols-3 lg:grid-cols-4 gap-8">
          {displayList.map(item => {
            const cartItem = cartItems.find(ci => ci.item._id === item._id);
            const qty = cartItem ? cartItem.quantity : 0;
            const cartId = cartItem?._id;

            return (
              <div key={item._id} className="relative group bg-[#4b3b1b] rounded-3xl overflow-hidden shadow-2xl 
                transform hover:-translate-y-4 transition-all duration-500 hover:shadow-red-900/40 
                border-2 border-transparent hover:border-amber-500/20 before:absolute before:inset-0 
                hover:before:opacity-20"
              >
                {/* IMAGE */}
                <div className="relative h-72 overflow-hidden">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    onLoad={(e) => e.currentTarget.classList.add('is-loaded')}
                    onError={(e) => { if (e.currentTarget) e.currentTarget.src = fallbackImage }}
                    loading="eager"
                    fetchPriority={displayList.indexOf(item) === 0 ? 'high' : 'auto'}
                    className="food-image-reveal w-full h-full object-cover brightness-90 group-hover:brightness-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/90" />

                  {/* RATING + HEARTS */}
                  <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center
                    bg-black/40 backdrop-blur-sm px-4 rounded-full"
                  >
                    <span className="flex items-center gap-2 text-amber-400">
                      <FaStar className="text-xl" />
                      <span className="font-bold">{item.rating}</span>
                    </span>
                    <span className="flex items-center gap-2 text-red-400">
                      <FaHeart className="text-xl animate-heartbeat" />
                      <span className="font-bold">{item.hearts}</span>
                    </span>
                  </div>
                </div>

                {/* CONTENT */}
                <div className="p-6 relative z-10">
                  <h3 className="text-2xl font-bold mb-2 bg-gradient-to-r from-amber-400 to-amber-500 bg-clip-text text-transparent italic font-[Playfair_Display]">
                    {item.name}
                  </h3>

                  <p className="text-gray-300 mb-5 text-sm leading-relaxed tracking-wide">
                    {item.description}
                  </p>

                  {/* ADD TO CART BUTTON / QTY CONTROLS */}
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-2xl font-bold text-amber-400 flex-1">
                      {Number(String(item.price ?? '').replace(/[^\d.]/g, '') || 0).toFixed(2)}
                    </span>

                    {qty > 0 ? (
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => {
                            qty > 1 ? updateQuantity(cartId, qty - 1) : removeFromCart(cartId);
                          }}
                          className="w-8 h-8 rounded-full bg-amber-900/40 flex items-center justify-center hover:bg-amber-800/50 transition"
                        >
                          <HiMinus className="w-4 h-4 text-amber-100" />
                        </button>

                        <span className="w-8 text-center text-amber-100">
                          {qty}
                        </span>

                        <button
                          onClick={() => updateQuantity(cartId, qty + 1)}
                          className="w-8 h-8 rounded-full bg-amber-900/40 flex items-center justify-center hover:bg-amber-800/50 transition"
                        >
                          <HiPlus className="w-4 h-4 text-amber-100" />
                        </button>
                      </div>
                    ) : (
                      <button
                        disabled={item.isPreview}
                        onClick={() => handleAddToCart(item)}
                        className={`${addButtonBase} ${addButtonHover} ${commonTransition} disabled:cursor-wait disabled:opacity-60`}
                      >
                        <div className="absolute inset-0 bg-graadient-to-r from-amber-500/20 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300" />
                        <FaPlus className="text-lg" />
                        <span className="relative z-10">{item.isPreview ? 'Loading' : 'Add'}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* GLOW BORDER + PARTICLES */}
                <div className="absolute inset-0 rounded-3xl pointer-events-none border-2 border-transparent group-hover:border-amber-500/30 transition-all duration-500">
                  <div className="opacity-0 group-hover:opacity-100">
                    <FloatingParticle />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* SHOW MORE / LESS BTN */}
        <div className="mt-12 flex justify-center">
          <button
            onClick={() => setShowAll(!showAll)}
            className="flex items-center gap-3 bg-gradient-to-r from-red-700 to-amber-700 text-white 
            px-8 py-4 rounded-2xl font-bold text-lg uppercase tracking-wider hover:scale-105 transition-all"
          >
            <FaFire className="text-xl animate-pulse" />
            <span>{showAll ? 'Show Less' : 'Show More'}</span>
          </button>
        </div>

      </div>
    </div>
  );
}

export default SpecialOffer;
