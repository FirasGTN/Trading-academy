import { createContext, useEffect, useMemo, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { COLLECTIONS } from "../firebase/collections";
import { auth, db, hasFirebaseConfig } from "../firebase/config";
import {
  getUserProfile,
  loginUser,
  logoutUser,
  registerUser,
  resetPassword,
  upsertUserProfile,
} from "../services/authService";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!hasFirebaseConfig) {
      setLoading(false);
      return undefined;
    }

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        setUser(null);
        setProfile(null);
        setLoading(false);
        return;
      }
      setUser(currentUser);
      setLoading(true);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!hasFirebaseConfig || !user?.uid) {
      return undefined;
    }

    let cancelled = false;
    let unsubscribeProfile = null;

    const attachProfileListener = async () => {
      const dbProfile = await getUserProfile(user.uid);
      if (!dbProfile) {
        const fallbackProfile = {
          uid: user.uid,
          email: user.email,
          role: "student",
          name: user.displayName || "Trader",
          enrolledCourses: [],
          wishlist: [],
        };
        await upsertUserProfile(user.uid, fallbackProfile);
      }

      if (cancelled) return;

      unsubscribeProfile = onSnapshot(
        doc(db, COLLECTIONS.USERS, user.uid),
        (snapshot) => {
          setProfile(snapshot.exists() ? snapshot.data() : null);
          setLoading(false);
        },
        () => {
          setLoading(false);
        }
      );
    };

    attachProfileListener();

    return () => {
      cancelled = true;
      if (unsubscribeProfile) {
        unsubscribeProfile();
      }
    };
  }, [user]);

  const handleRegister = async ({ name, email, password }) => {
    const registered = await registerUser({ name, email, password });
    setUser(registered);
    const dbProfile = await getUserProfile(registered.uid);
    setProfile(dbProfile);
    return registered;
  };

  const handleLogin = async ({ email, password }) => {
    const loggedInUser = await loginUser({ email, password });
    setUser(loggedInUser);
    const dbProfile = await getUserProfile(loggedInUser.uid);
    setProfile(dbProfile);
    return loggedInUser;
  };

  const handleLogout = async () => {
    await logoutUser();
    setUser(null);
    setProfile(null);
  };

  const value = useMemo(
    () => ({
      user,
      profile,
      loading,
      isAuthenticated: Boolean(user),
      isAdmin: profile?.role === "admin",
      register: handleRegister,
      login: handleLogin,
      logout: handleLogout,
      forgotPassword: resetPassword,
      refreshProfile: async () => {
        if (!user) return null;
        const dbProfile = await getUserProfile(user.uid);
        setProfile(dbProfile);
        return dbProfile;
      },
    }),
    [loading, profile, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
