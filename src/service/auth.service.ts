import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "./firebase";

export const register = async (
  fullName: string,
  email: string,
  password: string
) => {
  const userCredential = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );

  await updateProfile(userCredential.user, {
    displayName: fullName.trim(),
  });

  await setDoc(doc(db, "users", userCredential.user.uid), {
    uid: userCredential.user.uid,
    fullName: fullName.trim(),
    email: email.trim().toLowerCase(),
    createdAt: new Date().toISOString(),
  });

  return userCredential.user;
};

export const login = async (email: string, password: string) => {
  const userCredential = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );

  await setDoc(
    doc(db, "users", userCredential.user.uid),
    {
      uid: userCredential.user.uid,
      fullName: userCredential.user.displayName || "Student",
      email: (userCredential.user.email || email).trim().toLowerCase(),
    },
    { merge: true }
  );

  return userCredential.user;
};

export const logout = async () => {
  await signOut(auth);
};

export const resetPassword = async (email: string) => {
  await sendPasswordResetEmail(auth, email.trim());
};

export const updateStudentName = async (fullName: string) => {
  const user = auth.currentUser;
  if (!user) throw new Error("User not authenticated.");

  await updateProfile(user, { displayName: fullName.trim() });
  await setDoc(
    doc(db, "users", user.uid),
    { fullName: fullName.trim() },
    { merge: true }
  );
};
