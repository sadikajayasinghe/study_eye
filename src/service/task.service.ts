import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import { auth, db } from "./firebase";

export interface Task {
  id: string;
  userId: string;
  title: string;
  subject: string;
  description: string;
  dueDate: string;
  isCompleted: boolean;
  createdAt: string;
}

const taskCol = collection(db, "tasks");

export const saveTask = async (
  title: string,
  subject: string,
  description: string,
  dueDate: string,
  isCompleted: boolean = false
): Promise<Task> => {
  const user = auth.currentUser;
  if (!user) throw new Error("User not authenticated.");

  const newTask = {
    userId: user.uid,
    title: title.trim(),
    subject: subject.trim(),
    description: description.trim(),
    dueDate: dueDate.trim(),
    isCompleted,
    createdAt: new Date().toISOString(),
  };

  const docRef = await addDoc(taskCol, newTask);
  return { id: docRef.id, ...newTask };
};

export const getAllMyTask = async (): Promise<Task[]> => {
  const user = auth.currentUser;
  if (!user) throw new Error("User not authenticated.");

  const q = query(taskCol, where("userId", "==", user.uid));
  const snapshot = await getDocs(q);

  const tasks: Task[] = snapshot.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      userId: data.userId || user.uid,
      title: data.title || "",
      subject: data.subject || "General",
      description: data.description || "",
      dueDate: data.dueDate || "",
      isCompleted: Boolean(data.isCompleted),
      createdAt: data.createdAt || "",
    };
  });

  // Sort newest created tasks first without requiring a composite Firestore index
  return tasks.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
};

export const getTaskById = async (id: string): Promise<Task | null> => {
  const docSnap = await getDoc(doc(db, "tasks", id));
  if (!docSnap.exists()) return null;

  const data = docSnap.data();
  return {
    id: docSnap.id,
    userId: data.userId || "",
    title: data.title || "",
    subject: data.subject || "General",
    description: data.description || "",
    dueDate: data.dueDate || "",
    isCompleted: Boolean(data.isCompleted),
    createdAt: data.createdAt || "",
  };
};

export const updateTask = async (
  id: string,
  title: string,
  subject: string,
  description: string,
  dueDate: string,
  isCompleted: boolean
) => {
  const taskRef = doc(db, "tasks", id);
  await updateDoc(taskRef, {
    title: title.trim(),
    subject: subject.trim(),
    description: description.trim(),
    dueDate: dueDate.trim(),
    isCompleted,
  });
};

export const toggleTaskComplete = async (id: string, isCompleted: boolean) => {
  const taskRef = doc(db, "tasks", id);
  await updateDoc(taskRef, { isCompleted });
};

export const deleteTask = async (id: string) => {
  const taskRef = doc(db, "tasks", id);
  await deleteDoc(taskRef);
};
