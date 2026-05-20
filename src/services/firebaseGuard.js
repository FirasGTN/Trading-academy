import { hasFirebaseConfig } from "../firebase/config";

export const assertFirebaseReady = () => {
  if (!hasFirebaseConfig) {
    throw new Error(
      "Firebase configuration is missing. Add REACT_APP_FIREBASE_* variables in your environment."
    );
  }
};
