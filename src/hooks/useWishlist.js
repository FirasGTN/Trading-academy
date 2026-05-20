import { useEffect, useState } from "react";
import { hasFirebaseConfig } from "../firebase/config";
import { addToWishlist, getWishlist, removeFromWishlist } from "../services/wishlistService";

export const useWishlist = (userId) => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (!userId || !hasFirebaseConfig) {
        setLoading(false);
        return;
      }
      const data = await getWishlist(userId);
      setWishlist(data);
      setLoading(false);
    };
    load();
  }, [userId]);

  const toggleWishlist = async (courseId) => {
    if (!userId || !hasFirebaseConfig) return;
    if (wishlist.includes(courseId)) {
      await removeFromWishlist(userId, courseId);
      setWishlist((prev) => prev.filter((id) => id !== courseId));
      return;
    }
    await addToWishlist(userId, courseId);
    setWishlist((prev) => [...prev, courseId]);
  };

  return { wishlist, loading, toggleWishlist };
};
